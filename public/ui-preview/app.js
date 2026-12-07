/* AMKOR FMMS — Static UI/UX Pro Max Interactive Prototype
 * Pure client-side static data & interactive SVG charts (no backend/auth calls required).
 */

const COLORS = {
  green: '#22c55e',
  yellow: '#f59e0b',
  blue: '#3b82f6',
  red: '#ef4444',
  orange: '#f97316',
  purple: '#a855f7',
  slate: '#64748b',
};

const USERS = [
  {
    id: 'u-sup',
    email: 'supervisor@amkor.my',
    fullName: 'Ir. Farhan Ahmad',
    title: 'Facilities Maintenance Supervisor',
    role: 'supervisor',
    active: true,
  },
  {
    id: 'u-eng1',
    email: 'engineer1@amkor.my',
    fullName: 'Tan Wei Lun',
    title: 'Lead Equipment Engineer',
    role: 'engineer',
    active: true,
  },
  {
    id: 'u-eng2',
    email: 'engineer2@amkor.my',
    fullName: 'Siti Aminah',
    title: 'Cleanroom Maintenance Engineer',
    role: 'engineer',
    active: true,
  },
  {
    id: 'u-eng3',
    email: 'engineer3@amkor.my',
    fullName: 'Suresh Kumar',
    title: 'Facilities & HVAC Engineer',
    role: 'engineer',
    active: true,
  },
];

const EQUIPMENT = [
  {
    id: 'eq-1',
    name: 'Test Handler HT-01',
    type: 'Test Handler',
    location: 'Cleanroom Bay 4, Line 2',
    condition: 'good',
    description: 'High-throughput IC component final testing handler with dual-arm picker mechanism.',
    registeredAt: '2026-10-08',
  },
  {
    id: 'eq-2',
    name: 'Curing Oven CO-03',
    type: 'Oven / Curing Oven',
    location: 'Sub-Assembly Area 1',
    condition: 'fair',
    description: 'Nitrogen-purged thermal curing oven for post-die attach epoxy polymerization.',
    registeredAt: '2026-10-13',
  },
  {
    id: 'eq-3',
    name: 'Wire Bonder WB-12',
    type: 'Wire Bonder',
    location: 'Cleanroom Bay 2, Line 1',
    condition: 'poor',
    description: 'Ultra-fine pitch thermo-sonic ball bonder for gold/copper wire interconnects.',
    registeredAt: '2026-10-18',
  },
  {
    id: 'eq-4',
    name: 'Die Attach Machine DA-04',
    type: 'Die Attach Machine',
    location: 'Cleanroom Bay 3, Line 1',
    condition: 'good',
    description: 'High-precision automated die bonding platform with optical wafer mapping.',
    registeredAt: '2026-10-23',
  },
  {
    id: 'eq-5',
    name: 'Molding Machine MM-02',
    type: 'Molding Machine',
    location: 'Packaging Hall B',
    condition: 'out_of_service',
    description: 'Automated transfer molding press for epoxy mold compound (EMC) encapsulation.',
    registeredAt: '2026-10-28',
  },
  {
    id: 'eq-6',
    name: 'Plating Line PL-01',
    type: 'Plating Line',
    location: 'Chemical Processing Hall',
    condition: 'fair',
    description: 'Electrolytic tin-lead / pure tin continuous reel-to-reel plating line.',
    registeredAt: '2026-11-02',
  },
  {
    id: 'eq-7',
    name: 'AOI Machine AOI-05',
    type: 'Automated Optical Inspection (AOI)',
    location: 'Inspection Bay 1',
    condition: 'good',
    description: 'High-speed 3D automated optical inspection system for solder joint integrity.',
    registeredAt: '2026-11-07',
  },
  {
    id: 'eq-8',
    name: 'Chiller Plant CH-01',
    type: 'Compressor / Chiller',
    location: 'Central Utility Building (CUB)',
    condition: 'good',
    description: 'Centrifugal water-cooled chiller (500 RT) maintaining cleanroom temp & humidity.',
    registeredAt: '2026-11-12',
  },
];

const REQUESTS = [
  {
    id: 'REQ-101',
    equipmentId: 'eq-3',
    reporterId: 'u-eng1',
    title: 'Capillary clog and ultrasonic transducer drift',
    description: 'Wire bonder capillary repeatedly misfires bond wire on leadframe slot 4 (138 kHz drift).',
    priority: 'high',
    status: 'in_progress',
    createdAt: '2026-12-03',
    hasImage: true,
  },
  {
    id: 'REQ-102',
    equipmentId: 'eq-5',
    reporterId: 'u-eng2',
    title: 'Hydraulic ram pressure drop during mold cycle',
    description: 'Clamp pressure drops from 180 bar to 110 bar after 15 seconds holding time. Viton seal leak suspected.',
    priority: 'high',
    status: 'in_progress',
    createdAt: '2026-12-04',
    hasImage: true,
  },
  {
    id: 'REQ-103',
    equipmentId: 'eq-2',
    reporterId: 'u-eng1',
    title: 'Heating zone 2 thermocouple fluctuating +12C',
    description: 'Zone 2 exceeds 175C setpoint by +12C during N2 purge cycle.',
    priority: 'medium',
    status: 'in_progress',
    createdAt: '2026-12-05',
    hasImage: false,
  },
  {
    id: 'REQ-104',
    equipmentId: 'eq-6',
    reporterId: 'u-eng3',
    title: 'Anode basket corrosion in acid rinse bath',
    description: 'Observed visible pitting on titanium anode hook #3 during daily chemical check.',
    priority: 'medium',
    status: 'open',
    createdAt: '2026-12-06',
    hasImage: false,
  },
  {
    id: 'REQ-105',
    equipmentId: 'eq-4',
    reporterId: 'u-eng2',
    title: 'Collet pickup nozzle vacuum leakage',
    description: 'Intermittent die drop error (Code E-412) at wafer station.',
    priority: 'low',
    status: 'open',
    createdAt: '2026-12-06',
    hasImage: false,
  },
  {
    id: 'REQ-106',
    equipmentId: 'eq-1',
    reporterId: 'u-eng1',
    title: 'Handler socket contactor pin wear detected',
    description: 'Contact resistance exceeded 150 mOhm on test site 2.',
    priority: 'high',
    status: 'open',
    createdAt: '2026-12-07',
    hasImage: false,
  },
  {
    id: 'REQ-107',
    equipmentId: 'eq-8',
    reporterId: 'u-eng3',
    title: 'Condenser water pump vibration warning',
    description: 'Low-level mechanical hum detected at pump P-02 bearing housing.',
    priority: 'low',
    status: 'open',
    createdAt: '2026-12-07',
    hasImage: false,
  },
  {
    id: 'REQ-108',
    equipmentId: 'eq-7',
    reporterId: 'u-eng2',
    title: 'Calibration target drift on 3D laser scanner',
    description: 'Minor Z-axis offset of 0.08mm after optical head cleaning.',
    priority: 'medium',
    status: 'resolved',
    createdAt: '2026-11-27',
    hasImage: false,
  },
  {
    id: 'REQ-109',
    equipmentId: 'eq-1',
    reporterId: 'u-eng1',
    title: 'Gripper arm pneumatic solenoid valve delayed exhaust',
    description: 'Arm actuation slowed by 180ms causing handler index timeout.',
    priority: 'medium',
    status: 'resolved',
    createdAt: '2026-11-23',
    hasImage: false,
  },
  {
    id: 'REQ-110',
    equipmentId: 'eq-8',
    reporterId: 'u-eng3',
    title: 'Refrigerant R-134a pressure differential alert',
    description: 'High suction superheat warning triggered during peak shift load.',
    priority: 'high',
    status: 'resolved',
    createdAt: '2026-11-17',
    hasImage: false,
  },
];

const WORK_ORDERS = [
  {
    id: 'WO-2026-01',
    requestId: 'REQ-106',
    equipmentId: 'eq-1',
    assignedTo: 'u-eng1',
    title: 'Replace Test Handler DUT Site Contactor Pins',
    description: 'Clean contact pins with IPA, inspect alignment under microscope, and replace 16-pin array on Site 2.',
    status: 'pending',
    priority: 'high',
    dueDate: '2026-12-09',
    createdAt: '2026-12-06',
    month: 'Dec 2026',
    daysAgo: 1,
    logs: [
      { time: '2026-12-06 14:10', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Corrective Work Order created from REQ-106.' },
    ],
  },
  {
    id: 'WO-2026-02',
    requestId: 'REQ-104',
    equipmentId: 'eq-6',
    assignedTo: 'u-eng3',
    title: 'Inspect and Realign Plating Bath Anode Baskets',
    description: 'Neutralize rinse section, inspect titanium anode hooks, replace defective basket liners.',
    status: 'pending',
    priority: 'medium',
    dueDate: '2026-12-05', // overdue!
    createdAt: '2026-12-02',
    month: 'Dec 2026',
    daysAgo: 5,
    logs: [
      { time: '2026-12-02 09:30', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Assigned to Suresh Kumar.' },
    ],
  },
  {
    id: 'WO-2026-03',
    requestId: 'REQ-101',
    equipmentId: 'eq-3',
    assignedTo: 'u-eng1',
    title: 'Recalibrate Wire Bonder Ultrasonic Transducer & Capillary',
    description: 'Disassemble bond head, flush capillary guide, recalibrate PZT transducer frequency (138 kHz).',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-08',
    createdAt: '2026-12-03',
    month: 'Dec 2026',
    daysAgo: 4,
    logs: [
      { time: '2026-12-03 10:00', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Urgent high priority dispatch.' },
      { time: '2026-12-04 08:15', by: 'Tan Wei Lun', from: 'pending', to: 'in_progress', note: 'Bond head dismantled; capillary tip replaced.' },
    ],
  },
  {
    id: 'WO-2026-04',
    requestId: 'REQ-102',
    equipmentId: 'eq-5',
    assignedTo: 'u-eng2',
    title: 'Rebuild Molding Machine Hydraulic Cylinder Seals',
    description: 'Depressurize hydraulic circuit, dismantle clamping ram, install high-temperature Viton seal kit.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-08',
    createdAt: '2026-12-04',
    month: 'Dec 2026',
    daysAgo: 3,
    logs: [
      { time: '2026-12-04 11:20', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Machine LOTO locked out.' },
      { time: '2026-12-05 13:45', by: 'Siti Aminah', from: 'pending', to: 'in_progress', note: 'Hydraulic pressure bleed complete, fitting Viton kit.' },
    ],
  },
  {
    id: 'WO-2026-05',
    requestId: 'REQ-103',
    equipmentId: 'eq-2',
    assignedTo: 'u-eng1',
    title: 'Replace Curing Oven Zone 2 Thermocouple Sensor',
    description: 'Calibrate PID loop, verify 9-point thermal uniformity in nitrogen environment up to 220C.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-11',
    createdAt: '2026-12-05',
    month: 'Dec 2026',
    daysAgo: 2,
    logs: [
      { time: '2026-12-05 15:00', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Assigned for PID thermal check.' },
      { time: '2026-12-06 09:40', by: 'Tan Wei Lun', from: 'pending', to: 'in_progress', note: 'New Type-K sensor installed, running soak test.' },
    ],
  },
  {
    id: 'WO-2026-06',
    requestId: 'REQ-108',
    equipmentId: 'eq-7',
    assignedTo: 'u-eng2',
    title: 'Re-zero 3D AOI Laser Triangulation Camera',
    description: 'Clean optics using optical grade wipes, perform 3D calibration using certified AMKOR quartz reference block.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-11-28',
    createdAt: '2026-11-27',
    month: 'Nov 2026',
    daysAgo: 10,
    logs: [
      { time: '2026-11-27 10:15', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Scheduled laser re-zero.' },
      { time: '2026-11-27 14:20', by: 'Siti Aminah', from: 'pending', to: 'completed', note: 'Z-axis offset verified < 0.01mm.' },
    ],
  },
  {
    id: 'WO-2026-07',
    requestId: 'REQ-109',
    equipmentId: 'eq-1',
    assignedTo: 'u-eng1',
    title: 'Replace Pneumatic Solenoid on Handler Arm',
    description: 'Swapped SMC solenoid valve pack, tested 500 pick-and-place cycles without indexing lag.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-11-24',
    createdAt: '2026-11-23',
    month: 'Nov 2026',
    daysAgo: 14,
    logs: [
      { time: '2026-11-23 08:30', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'Valve pack stock issued.' },
      { time: '2026-11-23 16:40', by: 'Tan Wei Lun', from: 'pending', to: 'completed', note: '500 cycle QA passed.' },
    ],
  },
  {
    id: 'WO-2026-08',
    requestId: 'REQ-110',
    equipmentId: 'eq-8',
    assignedTo: 'u-eng3',
    title: 'Replace Chiller Refrigerant Filter Dryer Core',
    description: 'Isolated filter station, recovered trace gas, fitted Danfoss DCR core, performed helium leak check.',
    status: 'completed',
    priority: 'high',
    dueDate: '2026-11-18',
    createdAt: '2026-11-17',
    month: 'Nov 2026',
    daysAgo: 20,
    logs: [
      { time: '2026-11-17 09:00', by: 'Ir. Farhan Ahmad', from: null, to: 'pending', note: 'High differential alert response.' },
      { time: '2026-11-18 11:30', by: 'Suresh Kumar', from: 'pending', to: 'completed', note: 'Differential pressure restored to normal.' },
    ],
  },
  // Historical records across past 6 months
  {
    id: 'WO-2026-09',
    requestId: null,
    equipmentId: 'eq-3',
    assignedTo: 'u-eng1',
    title: 'Wire Bonder Capillary Alignment & Gold Wire Feed Repair',
    description: 'Realigned bond head guide clamp and replaced worn ceramic capillary tip.',
    status: 'completed',
    priority: 'high',
    dueDate: '2026-10-26',
    createdAt: '2026-10-24',
    month: 'Oct 2026',
    daysAgo: 44,
    logs: [{ time: '2026-10-26 15:00', by: 'Tan Wei Lun', from: 'in_progress', to: 'completed', note: 'Wire pull test 8.4gf passed.' }],
  },
  {
    id: 'WO-2026-10',
    requestId: null,
    equipmentId: 'eq-2',
    assignedTo: 'u-eng1',
    title: 'Curing Oven Zone 1 Thermocouple Drift Correction',
    description: 'Replaced thermal sensor in preheat stage and calibrated PID controller.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-10-19',
    createdAt: '2026-10-17',
    month: 'Oct 2026',
    daysAgo: 51,
    logs: [{ time: '2026-10-19 14:10', by: 'Tan Wei Lun', from: 'in_progress', to: 'completed', note: 'PID autotune verified.' }],
  },
  {
    id: 'WO-2026-11',
    requestId: null,
    equipmentId: 'eq-4',
    assignedTo: 'u-eng2',
    title: 'Die Attach Vacuum Ejector Pin Array Overhaul',
    description: 'Swapped ceramic ejector needles and tuned wafer table pickup height.',
    status: 'completed',
    priority: 'low',
    dueDate: '2026-09-26',
    createdAt: '2026-09-24',
    month: 'Sep 2026',
    daysAgo: 74,
    logs: [{ time: '2026-09-26 16:00', by: 'Siti Aminah', from: 'in_progress', to: 'completed', note: 'Optical pick accuracy 99.94%.' }],
  },
  {
    id: 'WO-2026-12',
    requestId: null,
    equipmentId: 'eq-1',
    assignedTo: 'u-eng1',
    title: 'Test Handler High-Speed Arm Belt Tension Adjustment',
    description: 'Tensioned dual-timing belts and cleaned opto-coupler position encoder.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-09-19',
    createdAt: '2026-09-17',
    month: 'Sep 2026',
    daysAgo: 81,
    logs: [{ time: '2026-09-19 12:30', by: 'Tan Wei Lun', from: 'in_progress', to: 'completed', note: 'Encoder jitter eliminated.' }],
  },
  {
    id: 'WO-2026-13',
    requestId: null,
    equipmentId: 'eq-5',
    assignedTo: 'u-eng2',
    title: 'Molding Machine Platen Heating Cartridge Replacement',
    description: 'Installed 2kW cartridge heaters on upper mold chase and verified clamp temperature.',
    status: 'completed',
    priority: 'high',
    dueDate: '2026-08-27',
    createdAt: '2026-08-25',
    month: 'Aug 2026',
    daysAgo: 104,
    logs: [{ time: '2026-08-27 17:00', by: 'Siti Aminah', from: 'in_progress', to: 'completed', note: 'Chase temp uniform at 175C.' }],
  },
  {
    id: 'WO-2026-14',
    requestId: null,
    equipmentId: 'eq-8',
    assignedTo: 'u-eng3',
    title: 'Central Chiller Condenser Pump Seal Kit Service',
    description: 'Replaced silicon carbide mechanical seal on secondary cooling loop pump.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-08-17',
    createdAt: '2026-08-14',
    month: 'Aug 2026',
    daysAgo: 115,
    logs: [{ time: '2026-08-17 15:20', by: 'Suresh Kumar', from: 'in_progress', to: 'completed', note: 'Zero drip leak observed.' }],
  },
  {
    id: 'WO-2026-15',
    requestId: null,
    equipmentId: 'eq-3',
    assignedTo: 'u-eng1',
    title: 'Wire Bonder Clamp Jaw Polishing and Torque Check',
    description: 'Polished micro-clamp jaws and calibrated bonding clamp pressure.',
    status: 'completed',
    priority: 'low',
    dueDate: '2026-07-26',
    createdAt: '2026-07-24',
    month: 'Jul 2026',
    daysAgo: 136,
    logs: [{ time: '2026-07-26 14:40', by: 'Tan Wei Lun', from: 'in_progress', to: 'completed', note: 'Bond repeatability nominal.' }],
  },
  {
    id: 'WO-2026-16',
    requestId: null,
    equipmentId: 'eq-6',
    assignedTo: 'u-eng3',
    title: 'Chemical Plating Line Rectifier Terminal Lugs Refurbishment',
    description: 'Cleaned copper oxidation and retorqued terminal lugs to 45 Nm.',
    status: 'completed',
    priority: 'medium',
    dueDate: '2026-07-16',
    createdAt: '2026-07-13',
    month: 'Jul 2026',
    daysAgo: 147,
    logs: [{ time: '2026-07-16 11:05', by: 'Suresh Kumar', from: 'in_progress', to: 'completed', note: 'IR thermography passed.' }],
  },
];

const PREVENTIVE_SCHEDULES = [
  {
    id: 'PM-301',
    equipmentId: 'eq-1',
    assignedTo: 'u-eng1',
    title: 'Weekly Test Handler Vacuum Line & Arm Lubrication',
    description: 'Verify vacuum suction (-85 kPa) and apply cleanroom-rated grease to linear bearings.',
    frequency: 'weekly',
    nextDueDate: '2026-12-09',
    status: 'scheduled',
    month: 'Dec 2026',
    daysAgo: 14,
  },
  {
    id: 'PM-302',
    equipmentId: 'eq-3',
    assignedTo: 'u-eng1',
    title: 'Monthly Wire Bonder Optical & EFO Alignment',
    description: 'Check Electronic Flame-Off spark intensity and clean wire feed clamps.',
    frequency: 'monthly',
    nextDueDate: '2026-12-12',
    status: 'scheduled',
    month: 'Dec 2026',
    daysAgo: 25,
  },
  {
    id: 'PM-303',
    equipmentId: 'eq-4',
    assignedTo: 'u-eng2',
    title: 'Weekly Die Attach Wafer Table Indexing Check',
    description: 'Verify theta rotational accuracy and inspect wafer ejector pins.',
    frequency: 'weekly',
    nextDueDate: '2026-12-08',
    status: 'in_progress',
    month: 'Dec 2026',
    daysAgo: 6,
  },
  {
    id: 'PM-304',
    equipmentId: 'eq-6',
    assignedTo: 'u-eng3',
    title: 'Monthly Plating Line Rectifier & Busbar Servicing',
    description: 'Inspect copper busbars for thermal discoloration and measure DC ripple voltage.',
    frequency: 'monthly',
    nextDueDate: '2026-12-04',
    status: 'overdue',
    month: 'Dec 2026',
    daysAgo: 35,
  },
  {
    id: 'PM-305',
    equipmentId: 'eq-8',
    assignedTo: 'u-eng3',
    title: 'Quarterly Chiller Compressor Oil & Vibration Analysis',
    description: 'Sample oil for particulate count and record FFT vibration spectra.',
    frequency: 'quarterly',
    nextDueDate: '2026-12-21',
    status: 'scheduled',
    month: 'Dec 2026',
    daysAgo: 70,
  },
  {
    id: 'PM-306',
    equipmentId: 'eq-2',
    assignedTo: 'u-eng2',
    title: 'Monthly Curing Oven Exhaust Damper & HEPA Filter Check',
    description: 'Certify cleanroom class 1000 laminar flow velocity and pressure differential.',
    frequency: 'monthly',
    nextDueDate: '2026-11-27',
    status: 'completed',
    month: 'Nov 2026',
    daysAgo: 40,
  },
  {
    id: 'PM-307',
    equipmentId: 'eq-3',
    assignedTo: 'u-eng1',
    title: 'Monthly Wire Bonder Calibration & Clamp Inspection',
    description: 'Laser transducer audit and micro-wire clamp inspection completed.',
    frequency: 'monthly',
    nextDueDate: '2026-10-23',
    status: 'completed',
    month: 'Oct 2026',
    daysAgo: 60,
  },
  {
    id: 'PM-308',
    equipmentId: 'eq-8',
    assignedTo: 'u-eng3',
    title: 'Quarterly Chiller Secondary Refrigerant Oil Profiling',
    description: 'Spectroscopic oil analysis completed within ISO cleanroom limits.',
    frequency: 'quarterly',
    nextDueDate: '2026-09-22',
    status: 'completed',
    month: 'Sep 2026',
    daysAgo: 90,
  },
  {
    id: 'PM-309',
    equipmentId: 'eq-2',
    assignedTo: 'u-eng2',
    title: 'Monthly Curing Oven 9-Point Nitrogen Uniformity Audit',
    description: 'Thermal profiler test passed with max delta T < 2.5C.',
    frequency: 'monthly',
    nextDueDate: '2026-08-23',
    status: 'completed',
    month: 'Aug 2026',
    daysAgo: 120,
  },
];

const NOTIFICATIONS = [
  {
    id: 'n-1',
    role: 'engineer',
    title: 'New Work Order Assigned: WO-2026-01',
    message: 'You are assigned to Replace Test Handler DUT Site Contactor Pins (Test Handler HT-01).',
    time: '12 mins ago',
    unread: true,
    type: 'assigned',
  },
  {
    id: 'n-2',
    role: 'supervisor',
    title: 'Preventive Schedule Overdue: PM-304',
    message: 'Monthly Plating Line Rectifier & Busbar Servicing (Plating Line PL-01) passed due date.',
    time: '2 hours ago',
    unread: true,
    type: 'overdue',
  },
  {
    id: 'n-3',
    role: 'supervisor',
    title: 'Work Order Status Updated: WO-2026-05',
    message: 'Tan Wei Lun updated Curing Oven Zone 2 Thermocouple Sensor to IN PROGRESS.',
    time: 'Yesterday',
    unread: true,
    type: 'status',
  },
  {
    id: 'n-4',
    role: 'all',
    title: 'Work Order Completed: WO-2026-06',
    message: 'Siti Aminah closed Re-zero 3D AOI Laser Triangulation Camera. Maintenance history updated.',
    time: '10 days ago',
    unread: false,
    type: 'completed',
  },
];

const state = {
  role: 'supervisor', // 'supervisor' | 'engineer'
  route: 'dashboard',
  theme: 'dark',
  analyticsRange: '6m', // '30d' | '6m' | 'all'
  analyticsType: 'all',
  filters: {
    requests: { search: '', status: 'all', priority: 'all' },
    workOrders: { search: '', status: 'all', equipment: 'all', onlyMine: false },
    preventive: { search: '', status: 'all', frequency: 'all' },
    equipment: { search: '', condition: 'all', type: 'all' },
  },
};

// Helpers
const getEq = (id) => EQUIPMENT.find((e) => e.id === id);
const getUser = (id) => USERS.find((u) => u.id === id);
const currentUser = () => (state.role === 'supervisor' ? USERS[0] : USERS[1]);

function badgeForStatus(status) {
  const map = {
    completed: ['Completed', 'badge-green'],
    resolved: ['Resolved', 'badge-green'],
    good: ['Good', 'badge-green'],
    in_progress: ['In Progress', 'badge-blue'],
    pending: ['Pending', 'badge-yellow'],
    open: ['Open', 'badge-yellow'],
    scheduled: ['Scheduled', 'badge-slate'],
    fair: ['Fair', 'badge-yellow'],
    poor: ['Poor', 'badge-orange'],
    overdue: ['Overdue', 'badge-red'],
    out_of_service: ['Out of Service', 'badge-red'],
    high: ['High Priority', 'badge-red'],
    medium: ['Medium Priority', 'badge-yellow'],
    low: ['Low Priority', 'badge-green'],
  };
  const [label, cls] = map[status] || [status, 'badge-slate'];
  return `<span class="badge ${cls}">${label}</span>`;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// Theme & Mobile Navigation
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
  document.getElementById('theme-label').textContent =
    state.theme === 'dark' ? 'Cleanroom Light' : 'OLED Dark Mode';
  showToast(`Switched to ${state.theme === 'dark' ? 'Industrial Dark (OLED)' : 'Cleanroom Light'} theme`);
}

function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('mobile-open');
  document.getElementById('sidebar-backdrop').classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sidebar-backdrop').classList.remove('open');
}

function switchRole(role) {
  state.role = role;
  state.filters.workOrders.onlyMine = role === 'engineer';
  document.querySelectorAll('.role-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.role === role);
  });
  if (role === 'engineer' && (state.route === 'reports' || state.route === 'users')) {
    state.route = 'dashboard';
  }
  closeDrawer();
  renderAll();
  showToast(`Switched active actor to ${currentUser().fullName} (${role.toUpperCase()})`);
}

function navigate(route, presetFilter) {
  state.route = route;
  if (presetFilter) {
    if (route === 'work-orders' && presetFilter.status) {
      state.filters.workOrders.status = presetFilter.status;
    }
    if (route === 'preventive' && presetFilter.status) {
      state.filters.preventive.status = presetFilter.status;
    }
    if (route === 'requests' && presetFilter.priority) {
      state.filters.requests.priority = presetFilter.priority;
    }
    if (route === 'equipment' && presetFilter.condition) {
      state.filters.equipment.condition = presetFilter.condition;
    }
  }
  closeMobileSidebar();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// SVG Tooltip Engine
function bindChartTooltips() {
  const tip = document.getElementById('chart-tooltip');
  document.querySelectorAll('[data-tip]').forEach((el) => {
    el.addEventListener('mouseenter', (e) => {
      tip.innerHTML = el.getAttribute('data-tip');
      tip.classList.add('visible');
    });
    el.addEventListener('mousemove', (e) => {
      tip.style.left = `${Math.min(window.innerWidth - 220, e.clientX + 14)}px`;
      tip.style.top = `${Math.max(12, e.clientY - 34)}px`;
    });
    el.addEventListener('mouseleave', () => {
      tip.classList.remove('visible');
    });
  });
}

// SVG Donut Chart Builder
function renderDonutSVG(segments, centerValue, centerLabel, onClickFnName) {
  const total = segments.reduce((s, item) => s + item.value, 0);
  if (total === 0) {
    return `<div style="padding: 28px; text-align: center; color: var(--color-fg-subtle); font-size: 12px;">No data yet</div>`;
  }
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  const arcs = segments
    .filter((s) => s.value > 0)
    .map((seg) => {
      const dash = (seg.value / total) * c;
      const gap = c - dash;
      const pct = Math.round((seg.value / total) * 100);
      const tip = `<strong>${seg.label}</strong><br/>${seg.value} records (${pct}%)`;
      const clickAttr = seg.clickAction ? `onclick="${seg.clickAction}" style="cursor:pointer;"` : '';
      const arc = `<circle
        cx="72" cy="72" r="${r}"
        fill="transparent"
        stroke="${seg.color}"
        stroke-width="20"
        stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        data-tip="${tip.replace(/"/g, '&quot;')}"
        ${clickAttr}
      />`;
      offset += dash;
      return arc;
    })
    .join('');

  const legend = segments
    .map(
      (seg) => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${seg.color}"></span>
        <span>${seg.label}: <strong>${seg.value}</strong></span>
      </span>`
    )
    .join('');

  return `
    <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
      <svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="${centerLabel}">
        <g transform="rotate(-90 72 72)">
          <circle cx="72" cy="72" r="${r}" fill="transparent" stroke="var(--color-muted)" stroke-width="20"></circle>
          ${arcs}
        </g>
        <text x="72" y="69" text-anchor="middle" fill="var(--color-fg)" font-family="Fira Code, monospace" font-size="20" font-weight="700">${centerValue}</text>
        <text x="72" y="86" text-anchor="middle" fill="var(--color-fg-subtle)" font-size="10" font-weight="600">${centerLabel}</text>
      </svg>
      <div class="legend-row" style="flex-direction:column; gap:7px; flex:1; min-width:135px;">
        ${legend}
      </div>
    </div>
  `;
}

// SVG Grouped / Single Vertical Bar Chart Builder
function renderVerticalBarSVG(labels, seriesList) {
  const maxVal = Math.max(1, ...seriesList.flatMap((s) => s.values));
  const width = 420;
  const height = 185;
  const padL = 28;
  const padB = 26;
  const padT = 14;
  const chartW = width - padL - 12;
  const chartH = height - padT - padB;
  const groupW = chartW / Math.max(1, labels.length);
  const barW = Math.min(22, (groupW - 14) / seriesList.length);

  const gridLines = [0, 0.5, 1]
    .map((ratio) => {
      const y = padT + chartH * (1 - ratio);
      const val = Math.round(maxVal * ratio);
      return `
        <line x1="${padL}" y1="${y}" x2="${width - 10}" y2="${y}" stroke="var(--color-border-subtle)" stroke-dasharray="3 3"></line>
        <text x="${padL - 6}" y="${y + 3}" text-anchor="end" fill="var(--color-fg-subtle)" font-family="Fira Code, monospace" font-size="9">${val}</text>
      `;
    })
    .join('');

  const bars = labels
    .map((lbl, i) => {
      const gx = padL + i * groupW + (groupW - barW * seriesList.length - (seriesList.length - 1) * 4) / 2;
      const rects = seriesList
        .map((s, si) => {
          const val = s.values[i] || 0;
          const bh = Math.max(val > 0 ? 4 : 0, (val / maxVal) * chartH);
          const x = gx + si * (barW + 4);
          const y = padT + chartH - bh;
          const tip = `<strong>${lbl}</strong><br/>${s.name}: ${val}`;
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${s.color}" data-tip="${tip.replace(/"/g, '&quot;')}" style="cursor:pointer; transition: opacity 150ms;" />`;
        })
        .join('');
      const tx = padL + i * groupW + groupW / 2;
      return `${rects}<text x="${tx.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--color-fg-subtle)" font-size="10" font-weight="600">${lbl}</text>`;
    })
    .join('');

  const legend = seriesList
    .map(
      (s) => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${s.color}"></span>
        <span>${s.name}</span>
      </span>`
    )
    .join('');

  return `
    <div class="svg-chart-wrap">
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="185" role="img" aria-label="Bar chart">
        ${gridLines}
        ${bars}
      </svg>
      <div class="legend-row" style="margin-top:6px;">${legend}</div>
    </div>
  `;
}

// Horizontal Bar Chart Builder (Equipment Downtime & Equipment Type)
function renderHorizontalBars(items) {
  if (!items.length) {
    return `<div style="padding: 28px; text-align: center; color: var(--color-fg-subtle); font-size: 12px;">No data yet</div>`;
  }
  const maxVal = Math.max(1, ...items.map((x) => x.value));
  return `
    <div style="display:flex; flex-direction:column; gap:10px;">
      ${items
        .map((item) => {
          const pct = Math.round((item.value / maxVal) * 100);
          const tip = `<strong>${item.label}</strong><br/>${item.value} maintenance records`;
          return `
            <div ${item.clickAction ? `onclick="${item.clickAction}"` : ''} data-tip="${tip.replace(/"/g, '&quot;')}" style="cursor:pointer;">
              <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
                <span style="font-weight:600; color:var(--color-fg);">${item.label}</span>
                <span style="font-family:var(--font-mono); font-weight:700; color:var(--color-fg-muted);">${item.value} records</span>
              </div>
              <div style="height:10px; border-radius:99px; background:var(--color-muted); overflow:hidden;">
                <div style="width:${pct}%; height:100%; border-radius:99px; background:${item.color}; transition:width 300ms ease;"></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

// Render Sidebar & Header
function renderChrome() {
  const user = currentUser();
  const isSup = state.role === 'supervisor';

  document.getElementById('sidebar-profile').innerHTML = `
    <div class="avatar">${user.fullName.charAt(0)}</div>
    <div style="min-width:0;">
      <div class="profile-name">${user.fullName}</div>
      <span class="profile-role ${user.role}">${user.role}</span>
    </div>
  `;

  const openReqs = REQUESTS.filter((r) => r.status !== 'resolved').length;
  const activeWOs = WORK_ORDERS.filter(
    (w) => w.status !== 'completed' && (isSup || w.assignedTo === user.id)
  ).length;
  const overduePM = PREVENTIVE_SCHEDULES.filter((p) => p.status === 'overdue').length;

  const navLinks = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: `<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect>`,
      badge: '',
    },
    {
      id: 'requests',
      label: 'Maintenance Requests',
      icon: `<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path><rect x="9" y="3" width="6" height="4" rx="1"></rect><path d="M9 12h6M9 16h4"></path>`,
      badge: openReqs,
    },
    {
      id: 'work-orders',
      label: 'Work Orders (Corrective)',
      icon: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>`,
      badge: activeWOs,
    },
    {
      id: 'preventive',
      label: 'Preventive Schedule',
      icon: `<rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>`,
      badge: overduePM > 0 ? `${overduePM}!` : '',
    },
    {
      id: 'equipment',
      label: 'Equipment Inventory',
      icon: `<rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"></path>`,
      badge: EQUIPMENT.length,
    },
  ];

  const supLinks = isSup
    ? [
        {
          id: 'reports',
          label: 'Reports & Export',
          icon: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line>`,
          badge: '',
        },
        {
          id: 'users',
          label: 'User Management',
          icon: `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>`,
          badge: USERS.length,
        },
      ]
    : [];

  const renderBtn = (item) => `
    <button type="button" class="nav-item ${state.route === item.id ? 'active' : ''}" onclick="navigate('${item.id}')">
      <span class="nav-item-left">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${item.icon}</svg>
        <span>${item.label}</span>
      </span>
      ${item.badge !== '' ? `<span class="nav-count">${item.badge}</span>` : ''}
    </button>
  `;

  document.getElementById('sidebar-nav').innerHTML = `
    <div class="nav-group-label">Maintenance Operations</div>
    ${navLinks.map(renderBtn).join('')}
    ${isSup ? `<div class="nav-group-label" style="margin-top:8px;">Supervisor Controls</div>${supLinks.map(renderBtn).join('')}` : ''}
  `;

  const unread = NOTIFICATIONS.filter((n) => n.unread).length;
  document.getElementById('sidebar-unread-count').textContent = unread;
}

function setHeader(title, subtitle, actionHtml = '') {
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;
  document.getElementById('header-actions').innerHTML = `
    ${actionHtml}
    <button type="button" class="btn btn-icon" onclick="navigate('notifications')" aria-label="Open Notifications">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
      </svg>
      ${unread > 0 ? `<span class="notif-badge">${unread}</span>` : ''}
    </button>
  `;
}

// Page Renderers
function renderDashboard() {
  const user = currentUser();
  if (state.role === 'engineer') {
    return renderEngineerDashboard(user);
  }
  return renderSupervisorDashboard();
}

function renderSupervisorDashboard() {
  setHeader(
    'Supervisor Operations Dashboard',
    'AMKOR Semiconductor Facilities — Data Visualization & Maintenance Analytics',
    `
      <button type="button" class="btn btn-secondary" onclick="navigate('reports')">Export PDF / CSV</button>
      <button type="button" class="btn btn-primary" onclick="showToast('Create Work Order workflow ready in live app')">+ New Work Order</button>
    `
  );

  // Filter analytics data by Period & Equipment Type
  const daysLimit = state.analyticsRange === '30d' ? 30 : state.analyticsRange === '6m' ? 185 : 9999;
  const orders = WORK_ORDERS.filter((wo) => {
    const eq = getEq(wo.equipmentId);
    const matchType = state.analyticsType === 'all' || (eq && eq.type === state.analyticsType);
    return wo.daysAgo <= daysLimit && matchType;
  });
  const pms = PREVENTIVE_SCHEDULES.filter((pm) => {
    const eq = getEq(pm.equipmentId);
    const matchType = state.analyticsType === 'all' || (eq && eq.type === state.analyticsType);
    return pm.daysAgo <= daysLimit && matchType;
  });
  const reqs = REQUESTS.filter((r) => {
    const eq = getEq(r.equipmentId);
    return state.analyticsType === 'all' || (eq && eq.type === state.analyticsType);
  });

  // Chart A: Work Orders by Status (Proposal 2.6.4 Green/Yellow/Red)
  const pendingCount = orders.filter((w) => w.status === 'pending').length;
  const inProgCount = orders.filter((w) => w.status === 'in_progress').length;
  const compCount = orders.filter((w) => w.status === 'completed').length;

  // Chart B: Monthly Trend (Jul - Dec 2026)
  const months = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026'];
  const shortMonths = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const woByMonth = months.map((m) => orders.filter((w) => w.month === m).length);
  const pmByMonth = months.map((m) => pms.filter((p) => p.month === m && p.status === 'completed').length);

  // Chart C: Top 5 Equipment Downtime (based on maintenance records only)
  const eqCounts = EQUIPMENT.map((eq) => ({
    id: eq.id,
    label: eq.name,
    value:
      orders.filter((w) => w.equipmentId === eq.id).length +
      pms.filter((p) => p.equipmentId === eq.id && p.status === 'completed').length,
    color: eq.condition === 'out_of_service' || eq.condition === 'poor' ? COLORS.red : COLORS.yellow,
    clickAction: `openEquipmentDrawer('${eq.id}')`,
  }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Chart D: Work Orders by Equipment Type
  const eqTypes = Array.from(new Set(EQUIPMENT.map((e) => e.type)));
  const typeCounts = eqTypes
    .map((t) => ({
      label: t,
      value: orders.filter((w) => getEq(w.equipmentId)?.type === t).length,
      color: COLORS.green,
      clickAction: `state.analyticsType='${t}'; renderAll();`,
    }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);

  // Chart E: Work Orders by Priority
  const highReq = reqs.filter((r) => r.priority === 'high').length;
  const medReq = reqs.filter((r) => r.priority === 'medium').length;
  const lowReq = reqs.filter((r) => r.priority === 'low').length;

  // Chart F: Preventive Compliance
  const pmComp = pms.filter((p) => p.status === 'completed').length;
  const pmOver = pms.filter((p) => p.status === 'overdue').length;
  const pmSched = pms.filter((p) => p.status === 'scheduled' || p.status === 'in_progress').length;
  const compliancePct = pms.length > 0 ? Math.round((pmComp / pms.length) * 100) : 0;

  return `
    <!-- Governance Notice -->
    <section class="governance-strip" aria-label="System Governance">
      <div class="governance-left">
        <div class="governance-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
        </div>
        <div>
          <h2 class="governance-title">Unified Maintenance Governance (Corrective &amp; Preventive Separated)</h2>
          <p class="governance-desc">
            Interactive analytics below replace static counters — click any segment or bar to drill into Work Orders, Schedules, or Equipment details.
          </p>
        </div>
      </div>
      <span class="badge badge-green">FACTORY CLEANROOM</span>
    </section>

    <!-- Analytics Filter Toolbar -->
    <section class="filter-bar" aria-label="Analytics Filters">
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span class="kpi-label" style="color:var(--color-fg-muted);">Analytics Scope (Section 2.6.2)</span>
        <div class="role-switcher" role="group" aria-label="Date Range Filter">
          <button type="button" class="role-btn ${state.analyticsRange === '30d' ? 'active' : ''}" onclick="state.analyticsRange='30d'; renderAll();">Last 30 Days</button>
          <button type="button" class="role-btn ${state.analyticsRange === '6m' ? 'active' : ''}" onclick="state.analyticsRange='6m'; renderAll();">Last 6 Months</button>
          <button type="button" class="role-btn ${state.analyticsRange === 'all' ? 'active' : ''}" onclick="state.analyticsRange='all'; renderAll();">All Time</button>
        </div>
      </div>

      <div class="filter-controls">
        <label for="analytics-eq-type" class="kpi-label">Machine Type:</label>
        <select id="analytics-eq-type" class="select-control" onchange="state.analyticsType=this.value; renderAll();">
          <option value="all">All Semiconductor Equipment</option>
          ${eqTypes.map((t) => `<option value="${t}" ${state.analyticsType === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        ${
          state.analyticsType !== 'all' || state.analyticsRange !== '6m'
            ? `<button type="button" class="btn btn-secondary" style="min-height:36px;" onclick="state.analyticsRange='6m'; state.analyticsType='all'; renderAll();">Reset</button>`
            : ''
        }
      </div>
    </section>

    <!-- 6 Charts Grid -->
    <section class="charts-grid" aria-label="Supervisor Maintenance Charts">
      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Work Orders by Status</h3>
            <p class="chart-note">Click a segment to open filtered Work Orders</p>
          </div>
          <span class="chart-tag">DONUT</span>
        </div>
        ${renderDonutSVG(
          [
            { label: 'Completed On Time', value: compCount, color: COLORS.green, clickAction: "navigate('work-orders', {status:'completed'})" },
            { label: 'In Progress', value: inProgCount, color: COLORS.yellow, clickAction: "navigate('work-orders', {status:'in_progress'})" },
            { label: 'Pending / Overdue Risk', value: pendingCount, color: COLORS.red, clickAction: "navigate('work-orders', {status:'pending'})" },
          ],
          orders.length,
          'Work Orders'
        )}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Maintenance Trend (Corrective vs Preventive)</h3>
            <p class="chart-note">Monthly activity across the last 6 months</p>
          </div>
          <span class="chart-tag">GROUPED BAR</span>
        </div>
        ${renderVerticalBarSVG(shortMonths, [
          { name: 'Corrective Work Orders', values: woByMonth, color: COLORS.yellow },
          { name: 'Preventive Completed', values: pmByMonth, color: COLORS.green },
        ])}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Top 5 Equipment Downtime</h3>
            <p class="chart-note">Based on maintenance records only (no IoT / sensor telemetry)</p>
          </div>
          <span class="chart-tag">RANKED BAR</span>
        </div>
        ${renderHorizontalBars(eqCounts)}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Work Orders by Equipment Type</h3>
            <p class="chart-note">Click any bar to isolate machine family analytics</p>
          </div>
          <span class="chart-tag">DISTRIBUTION</span>
        </div>
        ${renderHorizontalBars(typeCounts)}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Incident Requests by Priority</h3>
            <p class="chart-note">High vs Medium vs Low severity from maintenance_requests</p>
          </div>
          <span class="chart-tag">PRIORITY</span>
        </div>
        ${renderDonutSVG(
          [
            { label: 'High Priority', value: highReq, color: COLORS.red, clickAction: "navigate('requests', {priority:'high'})" },
            { label: 'Medium Priority', value: medReq, color: COLORS.yellow, clickAction: "navigate('requests', {priority:'medium'})" },
            { label: 'Low Priority', value: lowReq, color: COLORS.green, clickAction: "navigate('requests', {priority:'low'})" },
          ],
          reqs.length,
          'Requests'
        )}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">Preventive Schedule Compliance</h3>
            <p class="chart-note">Completed on time vs Overdue vs Upcoming routines</p>
          </div>
          <span class="chart-tag">${compliancePct}% RATE</span>
        </div>
        ${renderDonutSVG(
          [
            { label: 'Completed', value: pmComp, color: COLORS.green, clickAction: "navigate('preventive', {status:'completed'})" },
            { label: 'Scheduled / Active', value: pmSched, color: COLORS.yellow, clickAction: "navigate('preventive', {status:'scheduled'})" },
            { label: 'Overdue', value: pmOver, color: COLORS.red, clickAction: "navigate('preventive', {status:'overdue'})" },
          ],
          `${compliancePct}%`,
          'Compliance'
        )}
      </article>
    </section>

    <!-- Bottom Detail Lists -->
    <section class="two-col" aria-label="Latest Operations">
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Latest Corrective Work Orders</h3>
            <p class="panel-subtitle">Click any order to inspect status transitions</p>
          </div>
          <button type="button" class="btn btn-secondary" style="min-height:32px;" onclick="navigate('work-orders')">View All &rarr;</button>
        </div>
        <div>
          ${WORK_ORDERS.slice(0, 5)
            .map((wo) => {
              const eq = getEq(wo.equipmentId);
              const eng = getUser(wo.assignedTo);
              return `
                <div class="list-item" onclick="openWorkOrderDrawer('${wo.id}')">
                  <div>
                    <div class="row-title">${wo.title}</div>
                    <div class="row-sub">${eq ? eq.name : ''} &bull; Assignee: ${eng ? eng.fullName : ''} &bull; Due ${wo.dueDate}</div>
                  </div>
                  ${badgeForStatus(wo.status)}
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Next Scheduled Preventive Maintenance</h3>
            <p class="panel-subtitle">Calendar-driven routines (preventive_schedules)</p>
          </div>
          <button type="button" class="btn btn-secondary" style="min-height:32px;" onclick="navigate('preventive')">View All &rarr;</button>
        </div>
        <div>
          ${PREVENTIVE_SCHEDULES.filter((p) => p.status !== 'completed')
            .slice(0, 5)
            .map((pm) => {
              const eq = getEq(pm.equipmentId);
              return `
                <div class="list-item" onclick="openPreventiveDrawer('${pm.id}')">
                  <div>
                    <div class="row-title">${pm.title}</div>
                    <div class="row-sub">${eq ? eq.name : ''} &bull; ${pm.frequency.toUpperCase()} &bull; Due ${pm.nextDueDate}</div>
                  </div>
                  ${badgeForStatus(pm.status)}
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderEngineerDashboard(user) {
  setHeader(
    'Engineer Maintenance Workspace',
    `Scoped Performance & Assigned Operations for ${user.fullName}`,
    `<button type="button" class="btn btn-primary" onclick="navigate('work-orders')">My Work Orders</button>`
  );

  const myOrders = WORK_ORDERS.filter((w) => w.assignedTo === user.id);
  const myPending = myOrders.filter((w) => w.status === 'pending').length;
  const myInProg = myOrders.filter((w) => w.status === 'in_progress').length;
  const myDone = myOrders.filter((w) => w.status === 'completed').length;

  const months = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026'];
  const shortMonths = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const myCompletedMonthly = months.map(
    (m) => myOrders.filter((w) => w.month === m && w.status === 'completed').length
  );

  return `
    <section class="governance-strip">
      <div class="governance-left">
        <div class="governance-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
          </svg>
        </div>
        <div>
          <h2 class="governance-title">Engineer Scoped View (Strict RBAC: assigned_to = ${user.fullName})</h2>
          <p class="governance-desc">Displaying exclusively work orders and preventive routines assigned directly to you.</p>
        </div>
      </div>
      <span class="badge badge-green">ENGINEER SCOPE</span>
    </section>

    <section class="kpi-grid-4">
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">My Total Orders</span></div>
        <div class="kpi-value">${myOrders.length}</div>
        <div class="kpi-sub">All assigned corrective jobs</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-warning-bright);">Pending</span></div>
        <div class="kpi-value">${myPending}</div>
        <div class="kpi-sub">Awaiting start</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-info-bright);">In Progress</span></div>
        <div class="kpi-value">${myInProg}</div>
        <div class="kpi-sub">Active cleanroom repair</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-primary-bright);">Completed</span></div>
        <div class="kpi-value">${myDone}</div>
        <div class="kpi-sub">Logged in maintenance history</div>
      </div>
    </section>

    <section class="charts-grid">
      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">My Work by Status</h3>
            <p class="chart-note">Scoped exclusively to ${user.fullName}</p>
          </div>
          <span class="chart-tag">ENGINEER DONUT</span>
        </div>
        ${renderDonutSVG(
          [
            { label: 'Completed', value: myDone, color: COLORS.green, clickAction: "navigate('work-orders', {status:'completed'})" },
            { label: 'In Progress', value: myInProg, color: COLORS.yellow, clickAction: "navigate('work-orders', {status:'in_progress'})" },
            { label: 'Pending', value: myPending, color: COLORS.red, clickAction: "navigate('work-orders', {status:'pending'})" },
          ],
          myOrders.length,
          'Assigned'
        )}
      </article>

      <article class="chart-card">
        <div class="chart-head">
          <div>
            <h3 class="chart-title">My Completed Work Trend</h3>
            <p class="chart-note">Monthly completed work orders (last 6 months)</p>
          </div>
          <span class="chart-tag">6M TREND</span>
        </div>
        ${renderVerticalBarSVG(shortMonths, [
          { name: 'My Completed Work Orders', values: myCompletedMonthly, color: COLORS.green },
        ])}
      </article>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">My Assigned Work Orders</h3>
          <p class="panel-subtitle">Click any row to update status (any direction allowed with audit trail)</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Work Order Title</th>
              <th>Equipment</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${myOrders
              .slice(0, 6)
              .map(
                (wo) => `
              <tr onclick="openWorkOrderDrawer('${wo.id}')">
                <td style="font-family:var(--font-mono); font-weight:600;">${wo.id}</td>
                <td><div class="row-title">${wo.title}</div></td>
                <td>${getEq(wo.equipmentId)?.name || ''}</td>
                <td style="font-family:var(--font-mono);">${wo.dueDate}</td>
                <td>${badgeForStatus(wo.status)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderRequestsPage() {
  setHeader(
    'Maintenance Requests (Incident Reports)',
    'Report machine faults and track supervisor work-order conversion',
    `<button type="button" class="btn btn-primary" onclick="showToast('Submit Request form available in full app')">+ Submit Request</button>`
  );

  const f = state.filters.requests;
  const total = REQUESTS.length;
  const open = REQUESTS.filter((r) => r.status === 'open').length;
  const inProg = REQUESTS.filter((r) => r.status === 'in_progress').length;
  const resolved = REQUESTS.filter((r) => r.status === 'resolved').length;
  const highActive = REQUESTS.filter((r) => r.priority === 'high' && r.status !== 'resolved').length;

  const list = REQUESTS.filter((r) => {
    const eq = getEq(r.equipmentId);
    const q = f.search.toLowerCase();
    const matchQ =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      (eq && eq.name.toLowerCase().includes(q));
    const matchS = f.status === 'all' || r.status === f.status;
    const matchP = f.priority === 'all' || r.priority === f.priority;
    return matchQ && matchS && matchP;
  });

  return `
    <section class="kpi-grid-4" aria-label="Requests Summary Statistics">
      <button type="button" class="kpi-card ${f.status === 'all' && f.priority === 'all' ? 'active-all' : ''}" onclick="state.filters.requests.status='all'; state.filters.requests.priority='all'; renderAll();">
        <div class="kpi-top"><span class="kpi-label">Total Requests</span></div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">${highActive} active high priority</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'open' ? 'active-warning' : ''}" onclick="state.filters.requests.status = (state.filters.requests.status==='open'?'all':'open'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-warning-bright);">Open</span></div>
        <div class="kpi-value">${open}</div>
        <div class="kpi-sub">Awaiting assignment</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'in_progress' ? 'active-info' : ''}" onclick="state.filters.requests.status = (state.filters.requests.status==='in_progress'?'all':'in_progress'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-info-bright);">In Progress</span></div>
        <div class="kpi-value">${inProg}</div>
        <div class="kpi-sub">Work order active</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'resolved' ? 'active-success' : ''}" onclick="state.filters.requests.status = (state.filters.requests.status==='resolved'?'all':'resolved'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-primary-bright);">Resolved</span></div>
        <div class="kpi-value">${resolved}</div>
        <div class="kpi-sub">Closed &amp; verified</div>
      </button>
    </section>

    <section class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input class="input-control" type="text" placeholder="Search requests by title, symptom, or machine..." value="${f.search}" oninput="state.filters.requests.search=this.value; renderAllPreserveFocus('req-search');" id="req-search" />
      </div>
      <div class="filter-controls">
        <select class="select-control" onchange="state.filters.requests.status=this.value; renderAll();" aria-label="Filter by Status">
          <option value="all" ${f.status === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="open" ${f.status === 'open' ? 'selected' : ''}>Open</option>
          <option value="in_progress" ${f.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
          <option value="resolved" ${f.status === 'resolved' ? 'selected' : ''}>Resolved</option>
        </select>
        <select class="select-control" onchange="state.filters.requests.priority=this.value; renderAll();" aria-label="Filter by Priority">
          <option value="all" ${f.priority === 'all' ? 'selected' : ''}>All Priorities</option>
          <option value="high" ${f.priority === 'high' ? 'selected' : ''}>High</option>
          <option value="medium" ${f.priority === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${f.priority === 'low' ? 'selected' : ''}>Low</option>
        </select>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">Incident Registry (${list.length})</h3>
          <p class="panel-subtitle">Click any incident report to inspect details in the side drawer</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Incident Summary</th>
              <th>Equipment</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Logged</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((r) => {
                const eq = getEq(r.equipmentId);
                return `
                  <tr onclick="openRequestDrawer('${r.id}')">
                    <td style="font-family:var(--font-mono); font-weight:600;">${r.id}</td>
                    <td>
                      <div class="row-title">${r.title}</div>
                      <div class="row-sub">${r.description}</div>
                    </td>
                    <td>
                      <div style="font-weight:600;">${eq ? eq.name : ''}</div>
                      <div class="row-sub">${eq ? eq.location : ''}</div>
                    </td>
                    <td>${badgeForStatus(r.priority)}</td>
                    <td>${badgeForStatus(r.status)}</td>
                    <td style="font-family:var(--font-mono);">${r.createdAt}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWorkOrdersPage() {
  const user = currentUser();
  const isSup = state.role === 'supervisor';
  setHeader(
    'Corrective Work Orders',
    'Manage unscheduled machine repairs with full status transition audit logging',
    isSup
      ? `<button type="button" class="btn btn-primary" onclick="showToast('Create Work Order workflow available in full app')">+ Create Work Order</button>`
      : ''
  );

  const f = state.filters.workOrders;
  const scoped = f.onlyMine ? WORK_ORDERS.filter((w) => w.assignedTo === user.id) : WORK_ORDERS;
  const total = scoped.length;
  const pending = scoped.filter((w) => w.status === 'pending').length;
  const inProg = scoped.filter((w) => w.status === 'in_progress').length;
  const completed = scoped.filter((w) => w.status === 'completed').length;

  const list = scoped.filter((w) => {
    const eq = getEq(w.equipmentId);
    const q = f.search.toLowerCase();
    const matchQ =
      !q ||
      w.title.toLowerCase().includes(q) ||
      w.id.toLowerCase().includes(q) ||
      (eq && eq.name.toLowerCase().includes(q));
    const matchS = f.status === 'all' || w.status === f.status;
    const matchE = f.equipment === 'all' || w.equipmentId === f.equipment;
    return matchQ && matchS && matchE;
  });

  return `
    <section class="kpi-grid-4" aria-label="Work Orders Summary Statistics">
      <button type="button" class="kpi-card ${f.status === 'all' ? 'active-all' : ''}" onclick="state.filters.workOrders.status='all'; renderAll();">
        <div class="kpi-top"><span class="kpi-label">Total Work Orders</span></div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">All corrective orders</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'pending' ? 'active-warning' : ''}" onclick="state.filters.workOrders.status = (state.filters.workOrders.status==='pending'?'all':'pending'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-warning-bright);">Pending Action</span></div>
        <div class="kpi-value">${pending}</div>
        <div class="kpi-sub">Awaiting commencement</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'in_progress' ? 'active-info' : ''}" onclick="state.filters.workOrders.status = (state.filters.workOrders.status==='in_progress'?'all':'in_progress'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-info-bright);">In Progress</span></div>
        <div class="kpi-value">${inProg}</div>
        <div class="kpi-sub">Active technician repair</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'completed' ? 'active-success' : ''}" onclick="state.filters.workOrders.status = (state.filters.workOrders.status==='completed'?'all':'completed'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-primary-bright);">Completed</span></div>
        <div class="kpi-value">${completed}</div>
        <div class="kpi-sub">Passed QA inspection</div>
      </button>
    </section>

    <section class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input class="input-control" type="text" placeholder="Search work orders by ID, title, or machine..." value="${f.search}" oninput="state.filters.workOrders.search=this.value; renderAllPreserveFocus('wo-search');" id="wo-search" />
      </div>
      <div class="filter-controls">
        <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--color-fg-muted); padding:0 6px;">
          <input type="checkbox" ${f.onlyMine ? 'checked' : ''} onchange="state.filters.workOrders.onlyMine=this.checked; renderAll();" />
          Assigned to me
        </label>
        <select class="select-control" onchange="state.filters.workOrders.status=this.value; renderAll();" aria-label="Filter by Status">
          <option value="all" ${f.status === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="pending" ${f.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="in_progress" ${f.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
          <option value="completed" ${f.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
        <select class="select-control" onchange="state.filters.workOrders.equipment=this.value; renderAll();" aria-label="Filter by Equipment">
          <option value="all">All Equipment</option>
          ${EQUIPMENT.map((eq) => `<option value="${eq.id}" ${f.equipment === eq.id ? 'selected' : ''}>${eq.name}</option>`).join('')}
        </select>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">Corrective Work Orders (${list.length})</h3>
          <p class="panel-subtitle">Click any Work Order to inspect its audit log or test flexible status transitions</p>
        </div>
        <span class="badge badge-slate">ANY TRANSITION ALLOWED</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>WO ID</th>
              <th>Work Order</th>
              <th>Machine</th>
              <th>Assignee</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((w) => {
                const eq = getEq(w.equipmentId);
                const eng = getUser(w.assignedTo);
                return `
                  <tr onclick="openWorkOrderDrawer('${w.id}')">
                    <td style="font-family:var(--font-mono); font-weight:600;">${w.id}</td>
                    <td>
                      <div class="row-title">${w.title}</div>
                      <div class="row-sub">${w.logs.length} status transition(s) logged</div>
                    </td>
                    <td>${eq ? eq.name : ''}</td>
                    <td>${eng ? eng.fullName : ''}</td>
                    <td style="font-family:var(--font-mono);">${w.dueDate}</td>
                    <td>${badgeForStatus(w.status)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderPreventivePage() {
  const isSup = state.role === 'supervisor';
  setHeader(
    'Preventive Maintenance Schedules',
    'Calendar-driven preventive routines (separate preventive_schedules table)',
    isSup
      ? `<button type="button" class="btn btn-primary" onclick="showToast('New PM Schedule form available in full app')">+ New PM Schedule</button>`
      : ''
  );

  const f = state.filters.preventive;
  const total = PREVENTIVE_SCHEDULES.length;
  const scheduled = PREVENTIVE_SCHEDULES.filter((p) => p.status === 'scheduled').length;
  const inProg = PREVENTIVE_SCHEDULES.filter((p) => p.status === 'in_progress').length;
  const overdue = PREVENTIVE_SCHEDULES.filter((p) => p.status === 'overdue').length;
  const completed = PREVENTIVE_SCHEDULES.filter((p) => p.status === 'completed').length;
  const rate = Math.round((completed / Math.max(1, total)) * 100);

  const list = PREVENTIVE_SCHEDULES.filter((p) => {
    const eq = getEq(p.equipmentId);
    const q = f.search.toLowerCase();
    const matchQ = !q || p.title.toLowerCase().includes(q) || (eq && eq.name.toLowerCase().includes(q));
    const matchS = f.status === 'all' || p.status === f.status;
    const matchF = f.frequency === 'all' || p.frequency === f.frequency;
    return matchQ && matchS && matchF;
  });

  return `
    <section class="kpi-grid-5" aria-label="Preventive Schedule Summary">
      <button type="button" class="kpi-card ${f.status === 'all' ? 'active-all' : ''}" onclick="state.filters.preventive.status='all'; renderAll();">
        <div class="kpi-top"><span class="kpi-label">Total PM</span></div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">${rate}% compliance rate</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'scheduled' ? 'active-all' : ''}" onclick="state.filters.preventive.status = (state.filters.preventive.status==='scheduled'?'all':'scheduled'); renderAll();">
        <div class="kpi-top"><span class="kpi-label">Scheduled</span></div>
        <div class="kpi-value">${scheduled}</div>
        <div class="kpi-sub">Upcoming checks</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'in_progress' ? 'active-info' : ''}" onclick="state.filters.preventive.status = (state.filters.preventive.status==='in_progress'?'all':'in_progress'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-info-bright);">In Progress</span></div>
        <div class="kpi-value">${inProg}</div>
        <div class="kpi-sub">Ongoing servicing</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'overdue' ? 'active-danger' : ''}" onclick="state.filters.preventive.status = (state.filters.preventive.status==='overdue'?'all':'overdue'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-danger-bright);">Overdue</span></div>
        <div class="kpi-value">${overdue}</div>
        <div class="kpi-sub">Immediate attention</div>
      </button>
      <button type="button" class="kpi-card ${f.status === 'completed' ? 'active-success' : ''}" onclick="state.filters.preventive.status = (state.filters.preventive.status==='completed'?'all':'completed'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-primary-bright);">Completed</span></div>
        <div class="kpi-value">${completed}</div>
        <div class="kpi-sub">Compliant routines</div>
      </button>
    </section>

    <section class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input class="input-control" type="text" placeholder="Search preventive routines or equipment..." value="${f.search}" oninput="state.filters.preventive.search=this.value; renderAllPreserveFocus('pm-search');" id="pm-search" />
      </div>
      <div class="filter-controls">
        <select class="select-control" onchange="state.filters.preventive.status=this.value; renderAll();" aria-label="Filter by Status">
          <option value="all" ${f.status === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="scheduled" ${f.status === 'scheduled' ? 'selected' : ''}>Scheduled</option>
          <option value="in_progress" ${f.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
          <option value="overdue" ${f.status === 'overdue' ? 'selected' : ''}>Overdue</option>
          <option value="completed" ${f.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
        <select class="select-control" onchange="state.filters.preventive.frequency=this.value; renderAll();" aria-label="Filter by Frequency">
          <option value="all" ${f.frequency === 'all' ? 'selected' : ''}>All Frequencies</option>
          <option value="weekly" ${f.frequency === 'weekly' ? 'selected' : ''}>Weekly</option>
          <option value="monthly" ${f.frequency === 'monthly' ? 'selected' : ''}>Monthly</option>
          <option value="quarterly" ${f.frequency === 'quarterly' ? 'selected' : ''}>Quarterly</option>
        </select>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">Preventive Schedule Register (${list.length})</h3>
          <p class="panel-subtitle">Click any schedule to view details or mark complete</p>
        </div>
        <span class="badge badge-green">PREVENTIVE TABLE</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>PM ID</th>
              <th>Routine Title</th>
              <th>Equipment</th>
              <th>Frequency</th>
              <th>Next Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((pm) => {
                const eq = getEq(pm.equipmentId);
                return `
                  <tr onclick="openPreventiveDrawer('${pm.id}')">
                    <td style="font-family:var(--font-mono); font-weight:600;">${pm.id}</td>
                    <td>
                      <div class="row-title">${pm.title}</div>
                      <div class="row-sub">${pm.description}</div>
                    </td>
                    <td>${eq ? eq.name : ''}</td>
                    <td><span class="badge badge-slate">${pm.frequency}</span></td>
                    <td style="font-family:var(--font-mono);">${pm.nextDueDate}</td>
                    <td>${badgeForStatus(pm.status)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderEquipmentPage() {
  const isSup = state.role === 'supervisor';
  setHeader(
    'Semiconductor Equipment Registry',
    'Production & cleanroom machine catalog at AMKOR Telok Panglima Garang',
    isSup
      ? `<button type="button" class="btn btn-primary" onclick="showToast('Add Equipment form available in full app')">+ Add Equipment</button>`
      : ''
  );

  const f = state.filters.equipment;
  const types = Array.from(new Set(EQUIPMENT.map((e) => e.type)));
  const total = EQUIPMENT.length;
  const good = EQUIPMENT.filter((e) => e.condition === 'good').length;
  const fair = EQUIPMENT.filter((e) => e.condition === 'fair').length;
  const poor = EQUIPMENT.filter((e) => e.condition === 'poor').length;
  const oos = EQUIPMENT.filter((e) => e.condition === 'out_of_service').length;

  const list = EQUIPMENT.filter((eq) => {
    const q = f.search.toLowerCase();
    const matchQ =
      !q ||
      eq.name.toLowerCase().includes(q) ||
      eq.type.toLowerCase().includes(q) ||
      eq.location.toLowerCase().includes(q);
    const matchC = f.condition === 'all' || eq.condition === f.condition;
    const matchT = f.type === 'all' || eq.type === f.type;
    return matchQ && matchC && matchT;
  });

  return `
    <section class="kpi-grid-5" aria-label="Equipment Condition Summary">
      <button type="button" class="kpi-card ${f.condition === 'all' ? 'active-all' : ''}" onclick="state.filters.equipment.condition='all'; renderAll();">
        <div class="kpi-top"><span class="kpi-label">Total Machines</span></div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">${types.length} machine types</div>
      </button>
      <button type="button" class="kpi-card ${f.condition === 'good' ? 'active-success' : ''}" onclick="state.filters.equipment.condition = (state.filters.equipment.condition==='good'?'all':'good'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-primary-bright);">Good</span></div>
        <div class="kpi-value">${good}</div>
        <div class="kpi-sub">Fully operational</div>
      </button>
      <button type="button" class="kpi-card ${f.condition === 'fair' ? 'active-warning' : ''}" onclick="state.filters.equipment.condition = (state.filters.equipment.condition==='fair'?'all':'fair'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-warning-bright);">Fair</span></div>
        <div class="kpi-value">${fair}</div>
        <div class="kpi-sub">Minor wear recorded</div>
      </button>
      <button type="button" class="kpi-card ${f.condition === 'poor' ? 'active-orange' : ''}" onclick="state.filters.equipment.condition = (state.filters.equipment.condition==='poor'?'all':'poor'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-orange);">Poor</span></div>
        <div class="kpi-value">${poor}</div>
        <div class="kpi-sub">Pending overhaul</div>
      </button>
      <button type="button" class="kpi-card ${f.condition === 'out_of_service' ? 'active-danger' : ''}" onclick="state.filters.equipment.condition = (state.filters.equipment.condition==='out_of_service'?'all':'out_of_service'); renderAll();">
        <div class="kpi-top"><span class="kpi-label" style="color:var(--color-danger-bright);">Out of Service</span></div>
        <div class="kpi-value">${oos}</div>
        <div class="kpi-sub">LOTO locked out</div>
      </button>
    </section>

    <section class="filter-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input class="input-control" type="text" placeholder="Search machines by name, type, or cleanroom bay..." value="${f.search}" oninput="state.filters.equipment.search=this.value; renderAllPreserveFocus('eq-search');" id="eq-search" />
      </div>
      <div class="filter-controls">
        <select class="select-control" onchange="state.filters.equipment.condition=this.value; renderAll();" aria-label="Filter by Condition">
          <option value="all" ${f.condition === 'all' ? 'selected' : ''}>All Conditions</option>
          <option value="good" ${f.condition === 'good' ? 'selected' : ''}>Good</option>
          <option value="fair" ${f.condition === 'fair' ? 'selected' : ''}>Fair</option>
          <option value="poor" ${f.condition === 'poor' ? 'selected' : ''}>Poor</option>
          <option value="out_of_service" ${f.condition === 'out_of_service' ? 'selected' : ''}>Out of Service</option>
        </select>
        <select class="select-control" onchange="state.filters.equipment.type=this.value; renderAll();" aria-label="Filter by Type">
          <option value="all" ${f.type === 'all' ? 'selected' : ''}>All Machine Types</option>
          ${types.map((t) => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </div>
    </section>

    <section class="equipment-grid">
      ${list
        .map((eq) => {
          const histCount = WORK_ORDERS.filter((w) => w.equipmentId === eq.id && w.status === 'completed').length;
          return `
            <article class="eq-card" onclick="openEquipmentDrawer('${eq.id}')">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
                  ${badgeForStatus(eq.condition)}
                  <span style="font-family:var(--font-mono); font-size:11px; color:var(--color-fg-subtle);">${eq.registeredAt}</span>
                </div>
                <h3 style="margin:0; font-size:15px; font-weight:700; color:var(--color-fg);">${eq.name}</h3>
                <div style="font-size:12px; color:var(--color-primary-bright); font-weight:600; margin-top:3px;">${eq.type}</div>
                <div style="font-size:12px; color:var(--color-fg-subtle); margin-top:6px;">Bay: ${eq.location}</div>
                <p style="font-size:12px; color:var(--color-fg-muted); margin:8px 0 0; line-height:1.45;">${eq.description}</p>
              </div>
              <div style="padding-top:10px; border-top:1px solid var(--color-border-subtle); display:flex; justify-content:space-between; align-items:center; font-size:11.5px;">
                <span style="color:var(--color-primary-bright); font-weight:600;">View History (${histCount} records) &rarr;</span>
                <span class="badge badge-slate">EQUIPMENT</span>
              </div>
            </article>
          `;
        })
        .join('')}
    </section>
  `;
}

function renderReportsPage() {
  setHeader(
    'Reports & Exports',
    'Supervisor-only maintenance summary export (CSV / PDF)',
    `<button type="button" class="btn btn-primary" onclick="downloadSampleCSV()">Download CSV Report</button>`
  );

  return `
    <section class="kpi-grid-4">
      <div class="kpi-card">
        <div class="kpi-label">Corrective Work Orders</div>
        <div class="kpi-value">${WORK_ORDERS.length}</div>
        <div class="kpi-sub">Included in export dataset</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Preventive Routines</div>
        <div class="kpi-value">${PREVENTIVE_SCHEDULES.length}</div>
        <div class="kpi-sub">Calendar compliance records</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Registered Machines</div>
        <div class="kpi-value">${EQUIPMENT.length}</div>
        <div class="kpi-sub">Cleanroom &amp; CUB assets</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Export Formats</div>
        <div class="kpi-value" style="font-size:18px; padding-top:4px;">CSV + PDF</div>
        <div class="kpi-sub">jsPDF + jspdf-autotable in live app</div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">Work Order Report Preview</h3>
          <p class="panel-subtitle">Click Download CSV Report above to test static client-side export</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>ID</th><th>Title</th><th>Equipment</th><th>Assignee</th><th>Due Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${WORK_ORDERS.slice(0, 8)
              .map(
                (w) => `
              <tr onclick="openWorkOrderDrawer('${w.id}')">
                <td style="font-family:var(--font-mono);">${w.id}</td>
                <td>${w.title}</td>
                <td>${getEq(w.equipmentId)?.name || ''}</td>
                <td>${getUser(w.assignedTo)?.fullName || ''}</td>
                <td style="font-family:var(--font-mono);">${w.dueDate}</td>
                <td>${badgeForStatus(w.status)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderUsersPage() {
  setHeader(
    'User Management (Strict RBAC)',
    'Only 2 authorized roles exist: Supervisor (Admin) and Engineer (Staff + Engineer)',
    `<button type="button" class="btn btn-primary" onclick="showToast('Supervisor user creation modal available in live app')">+ Create Staff Account</button>`
  );

  return `
    <section class="governance-strip">
      <div class="governance-left">
        <div>
          <h2 class="governance-title">Strict RBAC Policy Enforced</h2>
          <p class="governance-desc">Public registration is disabled. Accounts are provisioned exclusively by the Maintenance Supervisor.</p>
        </div>
      </div>
      <span class="badge badge-green">2 ROLES ONLY</span>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div><h3 class="panel-title">Authorized AMKOR Maintenance Personnel (${USERS.length})</h3></div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Name</th><th>Work Email</th><th>Role</th><th>Designation</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${USERS.map(
              (u) => `
              <tr>
                <td><div class="row-title">${u.fullName}</div></td>
                <td style="font-family:var(--font-mono);">${u.email}</td>
                <td><span class="badge ${u.role === 'supervisor' ? 'badge-blue' : 'badge-green'}">${u.role}</span></td>
                <td>${u.title}</td>
                <td><span class="badge badge-green">Active</span></td>
              </tr>
            `
            ).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderNotificationsPage() {
  setHeader(
    'In-App Notifications',
    'Alerts for upcoming preventive schedules, work order assignments, and completions',
    `<button type="button" class="btn btn-secondary" onclick="NOTIFICATIONS.forEach(n=>n.unread=false); renderAll(); showToast('All notifications marked as read');">Mark All Read</button>`
  );

  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">In-App Notification Feed</h3>
          <p class="panel-subtitle">In-app notifications only (no external SMS/email gateway)</p>
        </div>
        <span class="badge badge-green">IN-APP ONLY</span>
      </div>
      <div>
        ${NOTIFICATIONS.map(
          (n) => `
          <div class="list-item" onclick="nMarkRead('${n.id}')">
            <div>
              <div class="row-title" style="display:flex; align-items:center; gap:8px;">
                ${n.unread ? `<span style="width:8px; height:8px; border-radius:99px; background:var(--color-primary-bright);"></span>` : ''}
                ${n.title}
              </div>
              <div class="row-sub">${n.message}</div>
            </div>
            <span style="font-family:var(--font-mono); font-size:11px; color:var(--color-fg-subtle); white-space:nowrap;">${n.time}</span>
          </div>
        `
        ).join('')}
      </div>
    </section>
  `;
}

function renderLoginPreview() {
  setHeader('Sign In Screen Preview', 'AMKOR Technology Malaysia — Facility Maintenance Portal');
  return `
    <section class="login-shell">
      <div class="login-card">
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:18px;">
          <div class="brand-monogram">AK</div>
          <div>
            <h2 style="margin:0; font-size:18px; font-weight:700;">AMKOR TECHNOLOGY MALAYSIA</h2>
            <p style="margin:2px 0 0; font-size:12px; color:var(--color-primary-bright);">Telok Panglima Garang, Selangor &bull; FMMS</p>
          </div>
        </div>

        <form onsubmit="event.preventDefault(); navigate('dashboard'); showToast('Signed in to static preview');">
          <div style="margin-bottom:12px;">
            <label for="login-email" class="kpi-label" style="display:block; margin-bottom:5px;">Work Email</label>
            <input id="login-email" class="input-control" style="padding-left:12px;" type="email" value="supervisor@amkor.my" required />
          </div>
          <div style="margin-bottom:16px;">
            <label for="login-pass" class="kpi-label" style="display:block; margin-bottom:5px;">Password</label>
            <input id="login-pass" class="input-control" style="padding-left:12px;" type="password" value="Supervisor#2026" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Sign In to Operations Console &rarr;</button>
        </form>

        <div style="margin-top:18px; padding-top:16px; border-top:1px solid var(--color-border-subtle);">
          <div class="kpi-label" style="margin-bottom:10px;">Quick Staff Access</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" class="btn btn-secondary" style="justify-content:space-between;" onclick="switchRole('supervisor'); navigate('dashboard');">
              <span><strong>Ir. Farhan Ahmad</strong> (Supervisor)</span>
              <span class="badge badge-blue">ADMIN</span>
            </button>
            <button type="button" class="btn btn-secondary" style="justify-content:space-between;" onclick="switchRole('engineer'); navigate('dashboard');">
              <span><strong>Tan Wei Lun</strong> (Lead Equipment Engineer)</span>
              <span class="badge badge-green">ENGINEER</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

// Slide-Over Detail Drawers
function openDrawer(eyebrow, title, bodyHtml) {
  document.getElementById('drawer-eyebrow').textContent = eyebrow;
  document.getElementById('drawer-title').textContent = title;
  document.getElementById('drawer-body').innerHTML = bodyHtml;
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('detail-drawer').classList.add('open');
}

function closeDrawer() {
  document.getElementById('drawer-backdrop').classList.remove('open');
  document.getElementById('detail-drawer').classList.remove('open');
}

function openWorkOrderDrawer(id) {
  const wo = WORK_ORDERS.find((w) => w.id === id);
  if (!wo) return;
  const eq = getEq(wo.equipmentId);
  const eng = getUser(wo.assignedTo);

  openDrawer(
    `Corrective Work Order • ${wo.id}`,
    wo.title,
    `
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${badgeForStatus(wo.status)}
        ${badgeForStatus(wo.priority)}
        <span class="badge badge-slate">CORRECTIVE</span>
      </div>
      <div class="detail-box">
        <div class="kpi-label">Scope of Work</div>
        <p style="margin:6px 0 0; font-size:13px; color:var(--color-fg-muted);">${wo.description}</p>
      </div>
      <div class="detail-box" style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px;">
        <div><span class="kpi-label">Equipment</span><div style="font-weight:600; margin-top:2px;">${eq?.name}</div></div>
        <div><span class="kpi-label">Assignee</span><div style="font-weight:600; margin-top:2px;">${eng?.fullName}</div></div>
        <div><span class="kpi-label">Due Date</span><div style="font-family:var(--font-mono); margin-top:2px;">${wo.dueDate}</div></div>
        <div><span class="kpi-label">Location</span><div style="margin-top:2px;">${eq?.location}</div></div>
      </div>

      <div class="detail-box">
        <div class="kpi-label" style="margin-bottom:8px;">Update Status (Any Direction Allowed)</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${['pending', 'in_progress', 'completed']
            .map(
              (st) => `
            <button type="button" class="btn ${wo.status === st ? 'btn-primary' : 'btn-secondary'}" style="flex:1; min-height:36px;" onclick="changeWorkOrderStatus('${wo.id}', '${st}')">
              ${st.replace('_', ' ').toUpperCase()}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div>
        <div class="kpi-label" style="margin-bottom:10px;">Audit Trail (work_order_status_log)</div>
        ${wo.logs
          .slice()
          .reverse()
          .map(
            (l) => `
          <div class="timeline-item">
            <div style="font-size:12px; font-weight:600;">${l.from ? `${l.from} → ${l.to}` : `Created as ${l.to}`}</div>
            <div style="font-size:11.5px; color:var(--color-fg-muted); margin-top:2px;">${l.note}</div>
            <div style="font-family:var(--font-mono); font-size:10.5px; color:var(--color-fg-subtle); margin-top:2px;">${l.by} • ${l.time}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
  );
}

function changeWorkOrderStatus(id, newStatus) {
  const wo = WORK_ORDERS.find((w) => w.id === id);
  if (!wo || wo.status === newStatus) return;
  const old = wo.status;
  wo.status = newStatus;
  wo.logs.push({
    time: 'Just now',
    by: currentUser().fullName,
    from: old,
    to: newStatus,
    note: `Status transitioned from ${old} to ${newStatus} in interactive preview.`,
  });
  renderAll();
  openWorkOrderDrawer(id);
  showToast(`${wo.id} updated: ${old} → ${newStatus}`);
}

function openRequestDrawer(id) {
  const req = REQUESTS.find((r) => r.id === id);
  if (!req) return;
  const eq = getEq(req.equipmentId);
  const rep = getUser(req.reporterId);
  openDrawer(
    `Incident Report • ${req.id}`,
    req.title,
    `
      <div style="display:flex; gap:8px;">${badgeForStatus(req.status)} ${badgeForStatus(req.priority)}</div>
      <div class="detail-box">
        <div class="kpi-label">Reported Issue</div>
        <p style="margin:6px 0 0; font-size:13px; color:var(--color-fg-muted);">${req.description}</p>
      </div>
      <div class="detail-box" style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px;">
        <div><span class="kpi-label">Machine</span><div style="font-weight:600; margin-top:2px;">${eq?.name}</div></div>
        <div><span class="kpi-label">Reporter</span><div style="font-weight:600; margin-top:2px;">${rep?.fullName}</div></div>
        <div><span class="kpi-label">Bay / Location</span><div style="margin-top:2px;">${eq?.location}</div></div>
        <div><span class="kpi-label">Date Logged</span><div style="font-family:var(--font-mono); margin-top:2px;">${req.createdAt}</div></div>
      </div>
    `
  );
}

function openPreventiveDrawer(id) {
  const pm = PREVENTIVE_SCHEDULES.find((p) => p.id === id);
  if (!pm) return;
  const eq = getEq(pm.equipmentId);
  const eng = getUser(pm.assignedTo);
  openDrawer(
    `Preventive Schedule • ${pm.id}`,
    pm.title,
    `
      <div style="display:flex; gap:8px;">${badgeForStatus(pm.status)} <span class="badge badge-slate">${pm.frequency}</span></div>
      <div class="detail-box">
        <div class="kpi-label">Routine Checklist</div>
        <p style="margin:6px 0 0; font-size:13px; color:var(--color-fg-muted);">${pm.description}</p>
      </div>
      <div class="detail-box" style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px;">
        <div><span class="kpi-label">Machine</span><div style="font-weight:600; margin-top:2px;">${eq?.name}</div></div>
        <div><span class="kpi-label">Assignee</span><div style="font-weight:600; margin-top:2px;">${eng?.fullName}</div></div>
        <div><span class="kpi-label">Next Due Date</span><div style="font-family:var(--font-mono); margin-top:2px;">${pm.nextDueDate}</div></div>
        <div><span class="kpi-label">Table</span><div style="font-family:var(--font-mono); margin-top:2px;">preventive_schedules</div></div>
      </div>
      ${
        pm.status !== 'completed' && state.role === 'supervisor'
          ? `<button type="button" class="btn btn-primary" onclick="markPmDone('${pm.id}')">Mark Routine Completed</button>`
          : ''
      }
    `
  );
}

function markPmDone(id) {
  const pm = PREVENTIVE_SCHEDULES.find((p) => p.id === id);
  if (!pm) return;
  pm.status = 'completed';
  renderAll();
  openPreventiveDrawer(id);
  showToast(`${pm.id} marked completed!`);
}

function openEquipmentDrawer(id) {
  const eq = getEq(id);
  if (!eq) return;
  const orders = WORK_ORDERS.filter((w) => w.equipmentId === eq.id);
  openDrawer(
    `Equipment Detail • ${eq.type}`,
    eq.name,
    `
      <div style="display:flex; gap:8px;">${badgeForStatus(eq.condition)} <span class="badge badge-slate">AMKOR ASSET</span></div>
      <div class="detail-box">
        <div class="kpi-label">Technical Specification</div>
        <p style="margin:6px 0 0; font-size:13px; color:var(--color-fg-muted);">${eq.description}</p>
        <div style="margin-top:8px; font-size:12px; color:var(--color-fg-subtle);">Location: <strong>${eq.location}</strong></div>
      </div>
      <div>
        <div class="kpi-label" style="margin-bottom:8px;">Maintenance History (${orders.length} records)</div>
        ${orders
          .map(
            (w) => `
          <div class="timeline-item" style="cursor:pointer;" onclick="openWorkOrderDrawer('${w.id}')">
            <div style="font-size:12.5px; font-weight:600;">${w.title}</div>
            <div style="font-size:11px; color:var(--color-fg-subtle); margin-top:2px;">${w.id} • ${w.status.toUpperCase()} • ${w.dueDate}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
  );
}

function nMarkRead(id) {
  const n = NOTIFICATIONS.find((x) => x.id === id);
  if (n) n.unread = false;
  renderAll();
}

function downloadSampleCSV() {
  const rows = [['WO ID', 'Title', 'Equipment', 'Assignee', 'Due Date', 'Status']];
  WORK_ORDERS.forEach((w) => {
    rows.push([w.id, `"${w.title}"`, getEq(w.equipmentId)?.name || '', getUser(w.assignedTo)?.fullName || '', w.dueDate, w.status]);
  });
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'amkor-fmms-work-orders-report.csv';
  a.click();
  showToast('Exported amkor-fmms-work-orders-report.csv');
}

// Main Render Loop
function renderAll() {
  renderChrome();
  const ws = document.getElementById('workspace');
  const views = {
    dashboard: renderDashboard,
    requests: renderRequestsPage,
    'work-orders': renderWorkOrdersPage,
    preventive: renderPreventivePage,
    equipment: renderEquipmentPage,
    reports: renderReportsPage,
    users: renderUsersPage,
    notifications: renderNotificationsPage,
    login: renderLoginPreview,
  };
  ws.innerHTML = (views[state.route] || renderDashboard)();
  bindChartTooltips();
}

function renderAllPreserveFocus(inputId) {
  const input = document.getElementById(inputId);
  const pos = input ? input.selectionStart : null;
  renderAll();
  const next = document.getElementById(inputId);
  if (next) {
    next.focus();
    if (pos !== null) next.setSelectionRange(pos, pos);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDrawer();
});

renderAll();
