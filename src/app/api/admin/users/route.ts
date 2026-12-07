import { NextResponse, type NextRequest } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { resolveUserProfile } from '@/lib/supabase/profile';
import type { User, UserRole } from '@/types';

const VALID_ROLES: readonly UserRole[] = ['supervisor', 'engineer'];

function isValidRole(role: unknown): role is UserRole {
  return typeof role === 'string' && (VALID_ROLES as readonly string[]).includes(role);
}

async function requireSupervisorAdmin() {
  if (!isSupabaseConfigured()) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Supabase Auth belum dikonfigurasi pada server.' },
        { status: 503 }
      ),
    };
  }

  const supabase = createServerSupabaseClient();
  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !authUser) {
    return {
      errorResponse: NextResponse.json({ error: 'Sesi tidak sah. Sila log masuk semula.' }, { status: 401 }),
    };
  }

  const callerProfile = await resolveUserProfile(supabase, authUser);
  if (!callerProfile || !callerProfile.is_active || callerProfile.role !== 'supervisor') {
    return {
      errorResponse: NextResponse.json(
        { error: 'Akses ditolak. Hanya Supervisor aktif dibenarkan mengurus akaun staf.' },
        { status: 403 }
      ),
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return {
      errorResponse: NextResponse.json(
        {
          error:
            'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi pada server (.env.local / Vercel Environment Variables).',
        },
        { status: 503 }
      ),
    };
  }

  return {
    callerProfile,
    admin: createAdminSupabaseClient(),
  };
}

async function findAuthUserIdForProfile(
  admin: SupabaseClient,
  profileId: string,
  previousEmail?: string
): Promise<string | null> {
  const { data: byId } = await admin.auth.admin.getUserById(profileId);
  if (byId?.user) {
    return byId.user.id;
  }

  if (!previousEmail) {
    return null;
  }

  const targetEmail = previousEmail.trim().toLowerCase();
  let page = 1;
  while (page <= 10) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) break;
    const match = data.users.find((u) => u.email?.toLowerCase() === targetEmail);
    if (match) return match.id;
    if (data.users.length < 200) break;
    page += 1;
  }

  return null;
}

export async function POST(request: NextRequest) {
  const gate = await requireSupervisorAdmin();
  if ('errorResponse' in gate) {
    return gate.errorResponse;
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak sah.' }, { status: 400 });
  }

  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const cleanEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role = body.role;
  const isActive = typeof body.is_active === 'boolean' ? body.is_active : true;

  if (!fullName || !cleanEmail) {
    return NextResponse.json({ error: 'Nama penuh dan e-mel kerja wajib diisi.' }, { status: 400 });
  }

  if (!isValidRole(role)) {
    return NextResponse.json(
      { error: 'Peranan tidak sah. Hanya supervisor atau engineer dibenarkan.' },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Kata laluan permulaan mestilah sekurang-kurangnya 8 aksara.' },
      { status: 400 }
    );
  }

  const { admin } = gate;

  const { data: existingProfile } = await admin
    .from('users')
    .select('id')
    .ilike('email', cleanEmail)
    .maybeSingle();

  if (existingProfile) {
    return NextResponse.json(
      { error: `E-mel ${cleanEmail} sudah berdaftar dalam direktori staf.` },
      { status: 409 }
    );
  }

  const { data: authCreated, error: authCreateError } = await admin.auth.admin.createUser({
    email: cleanEmail,
    password,
    email_confirm: true,
    ban_duration: isActive ? 'none' : '876000h',
    user_metadata: {
      full_name: fullName,
      role,
    },
  });

  if (authCreateError || !authCreated.user) {
    return NextResponse.json(
      { error: authCreateError?.message || 'Gagal menjana akaun di Supabase Auth.' },
      { status: 400 }
    );
  }

  const { data: insertedProfile, error: profileError } = await admin
    .from('users')
    .insert({
      id: authCreated.user.id,
      full_name: fullName,
      email: cleanEmail,
      role,
      is_active: isActive,
    })
    .select('*')
    .single();

  if (profileError || !insertedProfile) {
    await admin.auth.admin.deleteUser(authCreated.user.id);
    return NextResponse.json(
      { error: profileError?.message || 'Gagal menyimpan profil staf ke jadual users.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ user: insertedProfile as User }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const gate = await requireSupervisorAdmin();
  if ('errorResponse' in gate) {
    return gate.errorResponse;
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak sah.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'ID pengguna diperlukan.' }, { status: 400 });
  }

  const { callerProfile, admin } = gate;

  const { data: existingProfile, error: fetchError } = await admin
    .from('users')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError || !existingProfile) {
    return NextResponse.json({ error: 'Profil staf tidak dijumpai.' }, { status: 404 });
  }

  const current = existingProfile as User;
  const fullName =
    typeof body.full_name === 'string' && body.full_name.trim()
      ? body.full_name.trim()
      : current.full_name;
  const cleanEmail =
    typeof body.email === 'string' && body.email.trim()
      ? body.email.trim().toLowerCase()
      : current.email.toLowerCase();
  const nextRole = body.role !== undefined ? body.role : current.role;
  const nextActive = typeof body.is_active === 'boolean' ? body.is_active : current.is_active;
  const nextPassword = typeof body.password === 'string' ? body.password : '';

  if (!isValidRole(nextRole)) {
    return NextResponse.json(
      { error: 'Peranan tidak sah. Hanya supervisor atau engineer dibenarkan.' },
      { status: 400 }
    );
  }

  if (nextPassword && nextPassword.length < 8) {
    return NextResponse.json(
      { error: 'Kata laluan baharu mestilah sekurang-kurangnya 8 aksara.' },
      { status: 400 }
    );
  }

  if (current.id === callerProfile.id && (!nextActive || nextRole !== 'supervisor')) {
    return NextResponse.json(
      { error: 'Anda tidak boleh menyahaktifkan atau menurunkan peranan akaun sendiri.' },
      { status: 400 }
    );
  }

  if (cleanEmail !== current.email.toLowerCase()) {
    const { data: duplicate } = await admin
      .from('users')
      .select('id')
      .ilike('email', cleanEmail)
      .neq('id', current.id)
      .maybeSingle();
    if (duplicate) {
      return NextResponse.json(
        { error: `E-mel ${cleanEmail} sedang digunakan oleh staf lain.` },
        { status: 409 }
      );
    }
  }

  const authUserId = await findAuthUserIdForProfile(admin, current.id, current.email);
  if (authUserId) {
    const authUpdates: {
      email?: string;
      email_confirm?: boolean;
      password?: string;
      ban_duration: string;
      user_metadata: { full_name: string; role: UserRole };
    } = {
      ban_duration: nextActive ? 'none' : '876000h',
      user_metadata: {
        full_name: fullName,
        role: nextRole,
      },
    };

    if (cleanEmail !== current.email.toLowerCase()) {
      authUpdates.email = cleanEmail;
      authUpdates.email_confirm = true;
    }

    if (nextPassword) {
      authUpdates.password = nextPassword;
    }

    const { error: authUpdateError } = await admin.auth.admin.updateUserById(
      authUserId,
      authUpdates
    );
    if (authUpdateError) {
      return NextResponse.json({ error: authUpdateError.message }, { status: 400 });
    }
  }

  const { data: updatedProfile, error: updateError } = await admin
    .from('users')
    .update({
      full_name: fullName,
      email: cleanEmail,
      role: nextRole,
      is_active: nextActive,
    })
    .eq('id', current.id)
    .select('*')
    .single();

  if (updateError || !updatedProfile) {
    return NextResponse.json(
      { error: updateError?.message || 'Gagal mengemas kini profil staf.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ user: updatedProfile as User }, { status: 200 });
}
