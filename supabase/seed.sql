-- Facility Maintenance Management System (FMMS)
-- AMKOR Technology Malaysia Sdn. Bhd. (Telok Panglima Garang, Selangor)
-- Complete Seed Data for Stakeholder Demo
-- All records are clearly designated as DEMO data.

-- Constant UUIDs for consistent references across tables
DO $$
DECLARE
  -- Users
  u_sup uuid := 'a0000000-0000-0000-0000-000000000001';
  u_eng1 uuid := 'b0000000-0000-0000-0000-000000000001';
  u_eng2 uuid := 'b0000000-0000-0000-0000-000000000002';
  u_eng3 uuid := 'b0000000-0000-0000-0000-000000000003';

  -- Equipment (Semiconductor Machines)
  eq_th1 uuid := 'e0000000-0000-0000-0000-000000000001'; -- Test Handler HT-01
  eq_ov3 uuid := 'e0000000-0000-0000-0000-000000000002'; -- Curing Oven CO-03
  eq_wb12 uuid := 'e0000000-0000-0000-0000-000000000003'; -- Wire Bonder WB-12
  eq_da04 uuid := 'e0000000-0000-0000-0000-000000000004'; -- Die Attach DA-04
  eq_mm02 uuid := 'e0000000-0000-0000-0000-000000000005'; -- Molding Machine MM-02
  eq_pl01 uuid := 'e0000000-0000-0000-0000-000000000006'; -- Plating Line PL-01
  eq_aoi5 uuid := 'e0000000-0000-0000-0000-000000000007'; -- AOI Machine AOI-05
  eq_ch01 uuid := 'e0000000-0000-0000-0000-000000000008'; -- Chiller Plant CH-01

  -- Maintenance Requests
  req1 uuid := 'c0000000-0000-0000-0000-000000000001';
  req2 uuid := 'c0000000-0000-0000-0000-000000000002';
  req3 uuid := 'c0000000-0000-0000-0000-000000000003';
  req4 uuid := 'c0000000-0000-0000-0000-000000000004';
  req5 uuid := 'c0000000-0000-0000-0000-000000000005';
  req6 uuid := 'c0000000-0000-0000-0000-000000000006';
  req7 uuid := 'c0000000-0000-0000-0000-000000000007';
  req8 uuid := 'c0000000-0000-0000-0000-000000000008';
  req9 uuid := 'c0000000-0000-0000-0000-000000000009';
  req10 uuid := 'c0000000-0000-0000-0000-000000000010';

  -- Work Orders
  wo1 uuid := 'd0000000-0000-0000-0000-000000000001';
  wo2 uuid := 'd0000000-0000-0000-0000-000000000002';
  wo3 uuid := 'd0000000-0000-0000-0000-000000000003';
  wo4 uuid := 'd0000000-0000-0000-0000-000000000004';
  wo5 uuid := 'd0000000-0000-0000-0000-000000000005';
  wo6 uuid := 'd0000000-0000-0000-0000-000000000006';
  wo7 uuid := 'd0000000-0000-0000-0000-000000000007';
  wo8 uuid := 'd0000000-0000-0000-0000-000000000008';

  -- Preventive Schedules
  ps1 uuid := 'f0000000-0000-0000-0000-000000000001';
  ps2 uuid := 'f0000000-0000-0000-0000-000000000002';
  ps3 uuid := 'f0000000-0000-0000-0000-000000000003';
  ps4 uuid := 'f0000000-0000-0000-0000-000000000004';
  ps5 uuid := 'f0000000-0000-0000-0000-000000000005';
  ps6 uuid := 'f0000000-0000-0000-0000-000000000006';

BEGIN
  -- 1. SEED USERS (Supervisor + 3 Engineers)
  insert into users (id, email, full_name, role, is_active, created_at)
  values
    (u_sup, 'supervisor@amkor-demo.my', '[DEMO] Ir. Farhan Ahmad (Supervisor)', 'supervisor', true, now() - interval '90 days'),
    (u_eng1, 'engineer1@amkor-demo.my', '[DEMO] Tan Wei Lun (Lead Equipment Eng.)', 'engineer', true, now() - interval '85 days'),
    (u_eng2, 'engineer2@amkor-demo.my', '[DEMO] Siti Aminah (Cleanroom Maintenance Eng.)', 'engineer', true, now() - interval '80 days'),
    (u_eng3, 'engineer3@amkor-demo.my', '[DEMO] Suresh Kumar (Facilities & HVAC Eng.)', 'engineer', true, now() - interval '75 days')
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role;

  -- 2. SEED EQUIPMENT (Semiconductor machines only)
  insert into equipment (id, name, equipment_type, location, description, condition, created_at)
  values
    (eq_th1, '[DEMO] Test Handler HT-01', 'Test Handler', 'Cleanroom Bay 4, Line 2', 'High-throughput IC component final testing handler with dual-arm picker.', 'good', now() - interval '60 days'),
    (eq_ov3, '[DEMO] Curing Oven CO-03', 'Oven / Curing Oven', 'Sub-Assembly Area 1', 'Nitrogen-purged thermal curing oven for post-die attach epoxy polymerization.', 'fair', now() - interval '55 days'),
    (eq_wb12, '[DEMO] Wire Bonder WB-12', 'Wire Bonder', 'Cleanroom Bay 2, Line 1', 'Ultra-fine pitch thermo-sonic ball bonder for gold/copper wire interconnects.', 'poor', now() - interval '50 days'),
    (eq_da04, '[DEMO] Die Attach Machine DA-04', 'Die Attach Machine', 'Cleanroom Bay 3, Line 1', 'High-precision automated die bonding platform with optical wafer mapping.', 'good', now() - interval '45 days'),
    (eq_mm02, '[DEMO] Molding Machine MM-02', 'Molding Machine', 'Packaging Hall B', 'Automated transfer molding press for epoxy mold compound (EMC) encapsulation.', 'out_of_service', now() - interval '40 days'),
    (eq_pl01, '[DEMO] Plating Line PL-01', 'Plating Line', 'Chemical Processing Hall', 'Electrolytic tin-lead / pure tin continuous reel-to-reel plating line.', 'fair', now() - interval '35 days'),
    (eq_aoi5, '[DEMO] AOI Machine AOI-05', 'Automated Optical Inspection', 'Inspection Bay 1', 'High-speed 3D automated optical inspection system for solder joint integrity.', 'good', now() - interval '30 days'),
    (eq_ch01, '[DEMO] Chiller Plant CH-01', 'Compressor / Chiller', 'Central Utility Building (CUB)', 'Centrifugal water-cooled chiller (500 RT) maintaining cleanroom temp & humidity.', 'good', now() - interval '25 days')
  on conflict (id) do nothing;

  -- 3. SEED MAINTENANCE REQUESTS (10 requests)
  insert into maintenance_requests (id, reporter_id, equipment_id, title, description, priority, status, created_at)
  values
    (req1, u_eng1, eq_wb12, '[DEMO] Capillary clog and ultrasonic transducer drift', 'Wire bonder capillary repeatedly misfires bond wire on leadframe slot 4. Ultrasonic calibration out of spec.', 'high', 'in_progress', now() - interval '5 days'),
    (req2, u_eng2, eq_mm02, '[DEMO] Hydraulic ram pressure drop during mold cycle', 'Transfer mold cylinder lost 18% clamping tonnage mid-cycle, risking package flash defects. Machine stopped.', 'high', 'in_progress', now() - interval '4 days'),
    (req3, u_eng1, eq_ov3, '[DEMO] Heating zone 2 thermocouple fluctuating +12C', 'Temperature uniformity test showed intermittent spikes exceeding semiconductor AEC-Q100 profile limits.', 'medium', 'in_progress', now() - interval '3 days'),
    (req4, u_eng3, eq_pl01, '[DEMO] Anode basket corrosion in acid rinse bath', 'Chemical bath #3 anode bracket showing early crystallization and slight current distribution imbalance.', 'low', 'open', now() - interval '2 days'),
    (req5, u_eng2, eq_da04, '[DEMO] Collet pickup nozzle vacuum leakage', 'Vacuum sensor triggers nuisance alarms during wafer eject sequence. Optical vision requires fine tune.', 'medium', 'open', now() - interval '1 day'),
    (req6, u_eng1, eq_th1, '[DEMO] Handler socket contactor pin wear detected', 'Contactor pin resistance increased to 0.45 ohms on DUT site 2. Requires contactor clean and repin.', 'low', 'open', now() - interval '18 hours'),
    (req7, u_eng3, eq_ch01, '[DEMO] Condenser water pump vibration warning', 'Vibration accelerometer sensor reading 4.2 mm/s on secondary condenser motor bearing.', 'medium', 'open', now() - interval '12 hours'),
    (req8, u_eng2, eq_aoi5, '[DEMO] Calibration target drift on 3D laser scanner', 'Daily golden board verification flagged 1.8% offset on component height measurement.', 'low', 'resolved', now() - interval '10 days'),
    (req9, u_eng1, eq_th1, '[DEMO] Gripper arm pneumatic solenoid valve delayed exhaust', 'Pick-and-place arm delay causing cycle time penalty of 320ms per IC strip.', 'medium', 'resolved', now() - interval '14 days'),
    (req10, u_eng3, eq_ch01, '[DEMO] Refrigerant R-134a pressure differential alert', 'Differential pressure sensor across suction filter dryer exceeded 12 psi threshold.', 'high', 'resolved', now() - interval '20 days')
  on conflict (id) do nothing;

  -- 4. SEED WORK ORDERS (Corrective Maintenance only - 8 orders)
  insert into work_orders (id, request_id, equipment_id, assigned_to, created_by, title, description, type, status, due_date, completed_at, created_at)
  values
    -- WO1: Pending (Assigned to Tan Wei Lun)
    (wo1, req6, eq_th1, u_eng1, u_sup, '[DEMO] Replace Test Handler DUT Site Contactor Pins', 'Clean contact pins with IPA, inspect alignment under microscope, and replace 16-pin array on Site 2.', 'corrective', 'pending', now() + interval '2 days', null, now() - interval '12 hours'),
    -- WO2: Pending (Assigned to Suresh Kumar)
    (wo2, req4, eq_pl01, u_eng3, u_sup, '[DEMO] Inspect and Realign Plating Bath Anode Baskets', 'Neutralize rinse section, inspect titanium anode hooks, replace defective basket liners.', 'corrective', 'pending', now() + interval '3 days', null, now() - interval '1 day'),
    -- WO3: In Progress (Assigned to Tan Wei Lun)
    (wo3, req1, eq_wb12, u_eng1, u_sup, '[DEMO] Recalibrate Wire Bonder Ultrasonic Transducer & Capillary', 'Disassemble bond head, flush capillary guide, recalibrate PZT transducer transducer frequency (138 kHz).', 'corrective', 'in_progress', now() + interval '1 day', null, now() - interval '4 days'),
    -- WO4: In Progress (Assigned to Siti Aminah)
    (wo4, req2, eq_mm02, u_eng2, u_sup, '[DEMO] Rebuild Molding Machine Hydraulic Cylinder Seals', 'Depressurize hydraulic circuit, dismantle clamping ram, install high-temperature Viton seal kit.', 'corrective', 'in_progress', now() + interval '1 day', null, now() - interval '3 days'),
    -- WO5: In Progress (Assigned to Tan Wei Lun)
    (wo5, req3, eq_ov3, u_eng1, u_sup, '[DEMO] Replace Curing Oven Zone 2 Thermocouple Sensor', 'Calibrate PID loop, verify 9-point thermal uniformity in nitrogen environment up to 220C.', 'corrective', 'in_progress', now() + interval '4 days', null, now() - interval '2 days'),
    -- WO6: Completed (Assigned to Siti Aminah)
    (wo6, req8, eq_aoi5, u_eng2, u_sup, '[DEMO] Re-zero 3D AOI Laser Triangulation Camera', 'Clean optics using optical grade wipes, perform 3D calibration using certified AMKOR quartz reference block.', 'corrective', 'completed', now() - interval '9 days', now() - interval '9 days', now() - interval '10 days'),
    -- WO7: Completed (Assigned to Tan Wei Lun)
    (wo7, req9, eq_th1, u_eng1, u_sup, '[DEMO] Replace Pneumatic Solenoid on Handler Arm', 'Swapped SMC solenoid valve pack, tested 500 pick-and-place cycles without indexing lag.', 'corrective', 'completed', now() - interval '13 days', now() - interval '13 days', now() - interval '14 days'),
    -- WO8: Completed (Assigned to Suresh Kumar)
    (wo8, req10, eq_ch01, u_eng3, u_sup, '[DEMO] Replace Chiller Refrigerant Filter Dryer Core', 'Isolated filter station, recovered trace gas, fitted Danfoss DCR core, performed helium leak check.', 'corrective', 'completed', now() - interval '19 days', now() - interval '19 days', now() - interval '20 days'),
    -- Historical Completed Work Orders across past months (June - October 2026) for trend charts
    (gen_random_uuid(), null, eq_wb12, u_eng1, u_sup, '[DEMO] Wire Bonder Capillary Alignment & Gold Wire Feed Repair', 'Realigned bond head guide clamp and replaced worn ceramic capillary tip.', 'corrective', 'completed', now() - interval '42 days', now() - interval '42 days', now() - interval '44 days'),
    (gen_random_uuid(), null, eq_ov3, u_eng1, u_sup, '[DEMO] Curing Oven Zone 1 Thermocouple Drift Correction', 'Replaced thermal sensor in preheat stage and calibrated PID controller.', 'corrective', 'completed', now() - interval '49 days', now() - interval '49 days', now() - interval '51 days'),
    (gen_random_uuid(), null, eq_da04, u_eng2, u_sup, '[DEMO] Die Attach Vacuum Ejector Pin Array Overhaul', 'Swapped ceramic ejector needles and tuned wafer table pickup height.', 'corrective', 'completed', now() - interval '72 days', now() - interval '72 days', now() - interval '74 days'),
    (gen_random_uuid(), null, eq_th1, u_eng1, u_sup, '[DEMO] Test Handler High-Speed Arm Belt Tension Adjustment', 'Tensioned dual-timing belts and cleaned opto-coupler position encoder.', 'corrective', 'completed', now() - interval '79 days', now() - interval '79 days', now() - interval '81 days'),
    (gen_random_uuid(), null, eq_mm02, u_eng2, u_sup, '[DEMO] Molding Machine Platen Heating Cartridge Replacement', 'Installed 2kW cartridge heaters on upper mold chase and verified clamp temperature.', 'corrective', 'completed', now() - interval '102 days', now() - interval '102 days', now() - interval '104 days'),
    (gen_random_uuid(), null, eq_ch01, u_eng3, u_sup, '[DEMO] Central Chiller Condenser Pump Seal Kit Service', 'Replaced silicon carbide mechanical seal on secondary cooling loop pump.', 'corrective', 'completed', now() - interval '112 days', now() - interval '112 days', now() - interval '115 days'),
    (gen_random_uuid(), null, eq_wb12, u_eng1, u_sup, '[DEMO] Wire Bonder Clamp Jaw Polishing and Torque Check', 'Polished micro-clamp jaws and calibrated bonding clamp pressure.', 'corrective', 'completed', now() - interval '134 days', now() - interval '134 days', now() - interval '136 days'),
    (gen_random_uuid(), null, eq_pl01, u_eng3, u_sup, '[DEMO] Chemical Plating Line Rectifier Terminal Lugs Refurbishment', 'Cleaned copper oxidation and retorqued terminal lugs to 45 Nm.', 'corrective', 'completed', now() - interval '144 days', now() - interval '144 days', now() - interval '147 days'),
    (gen_random_uuid(), null, eq_th1, u_eng1, u_sup, '[DEMO] Test Handler DUT Site Contact Array Precision Cleaning', 'Cleaned pogo pin array under cleanroom inspection scope.', 'corrective', 'completed', now() - interval '162 days', now() - interval '162 days', now() - interval '164 days'),
    (gen_random_uuid(), null, eq_aoi5, u_eng2, u_sup, '[DEMO] AOI Machine Top Ring LED Illumination Array Replacement', 'Installed new 450nm white LED strobe module and balanced lux uniformity.', 'corrective', 'completed', now() - interval '172 days', now() - interval '172 days', now() - interval '175 days')
  on conflict (id) do nothing;

  -- 5. SEED PREVENTIVE SCHEDULES (Separate table)
  insert into preventive_schedules (id, equipment_id, assigned_to, created_by, title, description, frequency, next_due_date, status, created_at)
  values
    (ps1, eq_th1, u_eng1, u_sup, '[DEMO] Weekly Test Handler Vacuum Line & Arm Lubrication', 'Inspect air hoses, verify vacuum cups suction level (-85 kPa), apply cleanroom-rated grease to linear bearings.', 'weekly', current_date + 2, 'scheduled', now() - interval '14 days'),
    (ps2, eq_wb12, u_eng1, u_sup, '[DEMO] Monthly Wire Bonder Optical & EFO Alignment', 'Check Electronic Flame-Off spark intensity, calibrate microscopes, clean wire feed clamps.', 'monthly', current_date + 5, 'scheduled', now() - interval '25 days'),
    (ps3, eq_da04, u_eng2, u_sup, '[DEMO] Weekly Die Attach Wafer Table Indexing Check', 'Verify theta rotational accuracy, clean wafer ejector pins, check epoxy dispenser dispensing volume.', 'weekly', current_date + 1, 'in_progress', now() - interval '6 days'),
    (ps4, eq_pl01, u_eng3, u_sup, '[DEMO] Monthly Plating Line Rectifier & Busbar Servicing', 'Inspect copper busbars for thermal discoloration, tighten terminal torques, measure DC ripple voltage.', 'monthly', current_date - 3, 'overdue', now() - interval '35 days'),
    (ps5, eq_ch01, u_eng3, u_sup, '[DEMO] Quarterly Chiller Compressor Oil & Vibration Analysis', 'Sample oil for acid number and particulate count, check oil separator heater, record FFT vibration spectra.', 'quarterly', current_date + 14, 'scheduled', now() - interval '70 days'),
    (ps6, eq_ov3, u_eng2, u_sup, '[DEMO] Monthly Curing Oven Exhaust Damper & HEPA Filter Check', 'Measure exhaust static pressure differential, certify cleanroom class 1000 laminar flow velocity.', 'monthly', current_date - 10, 'completed', now() - interval '40 days'),
    -- Historical Completed Preventive Routines across past months
    (gen_random_uuid(), eq_wb12, u_eng1, u_sup, '[DEMO] Monthly Wire Bonder Calibration & Clamp Inspection', 'Laser transducer audit and micro-wire clamp inspection completed.', 'monthly', current_date - 45, 'completed', now() - interval '60 days'),
    (gen_random_uuid(), eq_ch01, u_eng3, u_sup, '[DEMO] Quarterly Chiller Secondary Refrigerant Oil Profiling', 'Spectroscopic oil analysis completed within standard ISO cleanroom limits.', 'quarterly', current_date - 76, 'completed', now() - interval '90 days'),
    (gen_random_uuid(), eq_ov3, u_eng2, u_sup, '[DEMO] Monthly Curing Oven 9-Point Nitrogen Uniformity Audit', 'Thermal profiler test passed with maximum delta T < 2.5C across chamber.', 'monthly', current_date - 106, 'completed', now() - interval '120 days'),
    (gen_random_uuid(), eq_pl01, u_eng3, u_sup, '[DEMO] Monthly Plating Line Acid Bath Titration & Sensor Recalibration', 'Chemical concentration levels adjusted to nominal spec and pH logged.', 'monthly', current_date - 136, 'completed', now() - interval '150 days'),
    (gen_random_uuid(), eq_th1, u_eng1, u_sup, '[DEMO] Monthly Test Handler Pneumatic Line & Suction Filter Replacement', 'Main air supply filters renewed and pressure regulators re-zeroed.', 'monthly', current_date - 166, 'completed', now() - interval '180 days')
  on conflict (id) do nothing;

  -- 6. SEED WORK ORDER STATUS LOG (Mandatory audit trail)
  insert into work_order_status_log (id, work_order_id, changed_by, old_status, new_status, note, changed_at)
  values
    -- WO1 creation
    (gen_random_uuid(), wo1, u_sup, null, 'pending', '[DEMO] Work order issued following operator alert.', now() - interval '12 hours'),
    -- WO2 creation
    (gen_random_uuid(), wo2, u_sup, null, 'pending', '[DEMO] Created during chemical line inspection walk.', now() - interval '1 day'),
    -- WO3 progression
    (gen_random_uuid(), wo3, u_sup, null, 'pending', '[DEMO] Initial assignment to Lead Wire Bond Engineer.', now() - interval '4 days'),
    (gen_random_uuid(), wo3, u_eng1, 'pending', 'in_progress', '[DEMO] Tool kit assembled, cleanroom entry authorized. Commencing transducer inspection.', now() - interval '2 days'),
    -- WO4 progression (example of status jump / revert capability)
    (gen_random_uuid(), wo4, u_sup, null, 'pending', '[DEMO] Urgent work order for Molding Machine pressure loss.', now() - interval '3 days'),
    (gen_random_uuid(), wo4, u_eng2, 'pending', 'in_progress', '[DEMO] Machine locked out (LOTO confirmed). Disassembly in progress.', now() - interval '2 days'),
    -- WO6 completion
    (gen_random_uuid(), wo6, u_sup, null, 'pending', '[DEMO] Issued for AOI drift.', now() - interval '10 days'),
    (gen_random_uuid(), wo6, u_eng2, 'pending', 'in_progress', '[DEMO] Beginning laser sensor cleaning and quartz calibration.', now() - interval '9 days' - interval '4 hours'),
    (gen_random_uuid(), wo6, u_eng2, 'in_progress', 'completed', '[DEMO] Calibration verified with golden sample board. Height offset < 0.1%. Ready for production.', now() - interval '9 days'),
    -- WO7 completion (jump straight from pending to completed)
    (gen_random_uuid(), wo7, u_sup, null, 'pending', '[DEMO] Work order created.', now() - interval '14 days'),
    (gen_random_uuid(), wo7, u_eng1, 'pending', 'completed', '[DEMO] Fast replacement of modular solenoid valve assembly performed immediately upon discovery.', now() - interval '13 days')
  on conflict (id) do nothing;

  -- 7. SEED MAINTENANCE HISTORY (Equipment historical record)
  insert into maintenance_history (id, equipment_id, work_order_id, preventive_schedule_id, performed_by, notes, performed_at)
  values
    (gen_random_uuid(), eq_aoi5, wo6, null, u_eng2, '[DEMO] Corrective Maintenance: Completed 3D triangulation calibration with quartz reference standard. Machine returned to production in Good condition.', now() - interval '9 days'),
    (gen_random_uuid(), eq_th1, wo7, null, u_eng1, '[DEMO] Corrective Maintenance: Swapped faulty pneumatic solenoid on handler arm. Restored cycle time to 1.1s.', now() - interval '13 days'),
    (gen_random_uuid(), eq_ch01, wo8, null, u_eng3, '[DEMO] Corrective Maintenance: Replaced refrigerant filter dryer core and verified pressure drop normal at 1.5 psi.', now() - interval '19 days'),
    (gen_random_uuid(), eq_ov3, null, ps6, u_eng2, '[DEMO] Preventive Maintenance: Performed monthly HEPA filter pressure check and exhaust damper inspection. All airflow parameters verified.', now() - interval '10 days')
  on conflict (id) do nothing;

  -- 8. SEED NOTIFICATIONS (In-app only: before maintenance, after maintenance, assigned, status changed)
  insert into notifications (id, user_id, type, title, message, related_work_order_id, related_schedule_id, is_read, created_at)
  values
    -- For Engineer Tan Wei Lun
    (gen_random_uuid(), u_eng1, 'before_maintenance', '[DEMO] Due Tomorrow: Test Handler Vacuum PM', 'Preventive schedule [DEMO] Weekly Test Handler Vacuum Line & Arm Lubrication is due in 1 day.', null, ps1, false, now() - interval '4 hours'),
    (gen_random_uuid(), u_eng1, 'work_order_assigned', '[DEMO] New Work Order Assigned', 'You have been assigned to Work Order: [DEMO] Replace Test Handler DUT Site Contactor Pins.', wo1, null, false, now() - interval '12 hours'),
    (gen_random_uuid(), u_eng1, 'status_changed', '[DEMO] Status Updated', 'Work Order [DEMO] Recalibrate Wire Bonder Ultrasonic Transducer & Capillary changed to In Progress.', wo3, null, true, now() - interval '2 days'),
    -- For Engineer Siti Aminah
    (gen_random_uuid(), u_eng2, 'before_maintenance', '[DEMO] Due Today: Die Attach Wafer Table PM', 'Preventive schedule [DEMO] Weekly Die Attach Wafer Table Indexing Check is due today. Please update checklist.', null, ps3, false, now() - interval '2 hours'),
    (gen_random_uuid(), u_eng2, 'work_order_assigned', '[DEMO] New Work Order Assigned', 'You have been assigned to Work Order: [DEMO] Rebuild Molding Machine Hydraulic Cylinder Seals.', wo4, null, false, now() - interval '3 days'),
    -- For Engineer Suresh Kumar
    (gen_random_uuid(), u_eng3, 'before_maintenance', '[DEMO] Preventive Schedule Overdue', 'Schedule [DEMO] Monthly Plating Line Rectifier & Busbar Servicing is past due date.', null, ps4, false, now() - interval '1 day'),
    (gen_random_uuid(), u_eng3, 'after_maintenance', '[DEMO] Maintenance Completed', 'Work Order [DEMO] Replace Chiller Refrigerant Filter Dryer Core has been marked as Completed.', wo8, null, true, now() - interval '19 days'),
    -- For Supervisor Farhan Ahmad
    (gen_random_uuid(), u_sup, 'after_maintenance', '[DEMO] Work Order Completed by Engineer', 'Engineer Siti Aminah marked Work Order [DEMO] Re-zero 3D AOI Laser Triangulation Camera as Completed.', wo6, null, false, now() - interval '9 days'),
    (gen_random_uuid(), u_sup, 'after_maintenance', '[DEMO] Work Order Completed by Engineer', 'Engineer Tan Wei Lun marked Work Order [DEMO] Replace Pneumatic Solenoid on Handler Arm as Completed.', wo7, null, true, now() - interval '13 days'),
    (gen_random_uuid(), u_sup, 'status_changed', '[DEMO] Status Change: Molding Machine', 'Work Order [DEMO] Rebuild Molding Machine Hydraulic Cylinder Seals was updated to In Progress.', wo4, null, false, now() - interval '2 days')
  on conflict (id) do nothing;

  -- 9. SEED REQUEST IMAGES (Optional images for demo requests)
  insert into request_images (id, request_id, work_order_id, storage_path, uploaded_at)
  values
    (gen_random_uuid(), req1, null, 'demo-images/wire-bonder-clog.jpg', now() - interval '5 days'),
    (gen_random_uuid(), req2, null, 'demo-images/hydraulic-cylinder-leak.jpg', now() - interval '4 days')
  on conflict (id) do nothing;

END $$;
