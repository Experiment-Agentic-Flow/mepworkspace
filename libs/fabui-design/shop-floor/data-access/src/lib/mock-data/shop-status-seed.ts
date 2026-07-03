import { AssemblyCheckpointStatus, CheckpointStatus } from '../models/checkpoint.model';

/** Auto-released Pipe Shop work packages from Westminster seed. */
export const PIPE_SHOP_RELEASED_WORK_PACKAGE_IDS = [
  'wp-1779181704021-bfsgz0', // HWS-L4-001
  'wp-1779182010299-g3shdk', // HWR-L4-001
  'wp-1779183131761-a5la0w', // GAS-L4-001
  'wp-1779185468557-yuyt80', // HWR-L4-002
  'wp-1779186075419-a790nu', // HWS-L4-002
  'wp-1779187282100-ne5so6', // RFS-L4-001
  'wp-1779187392539-zd4um9', // RFL-L4-001
  'wp-1779187767707-0mqt1a', // HNG-L4-001
  'wp-1779187887409-7fpsmt', // HNG-L4-002
] as const;

/**
 * Checkpoint status for released WPs without viewer assemblies.
 * Treated as a single work unit on the kanban board.
 */
export interface WorkPackageUnitCheckpointStatus {
  workPackageId: string;
  checkpointId: string;
  status: CheckpointStatus;
  startedAt?: string;
  completedAt?: string;
  workerId?: string;
}

const HWS_L4_001_ASSEMBLIES = [
  '1779200636463-xobpss4u5',
  '1779200673870-upi6e1ge0',
  '1779200683274-zi0ul2zg1',
  '1779200749469-npxbq5mp2',
  '1779200787734-qld60hrh9',
  '1779200807464-9r1w0ves6',
  '1779200856004-fwqmy9fr3',
  '1779200907188-7hv8joan6',
  '1779200915499-j9khtaf8j',
  '1779200926307-ruvm01js5',
  '1779200943243-mqlw5uul2',
  '1779200957375-qw7lm5m0m',
  '1779201013870-l64g4y1ky',
  '1779201018462-3xfywl142',
  '1779201047022-4rxfopy9o',
  '1779201052006-jo7zz9qux',
  '1779201084984-x1dfp5zqz',
  '1779201180845-8rb2ezwzg',
  '1779201196429-8gfx24n1s',
  '1779201203597-q1z83oo5s',
] as const;

const HWR_L4_001_ASSEMBLIES = [
  '1779203068266-80ek3tpom',
  '1779203161145-qgoqo721t',
  '1779203180117-hfhec4qv7',
  '1779203639910-ef5eciqv4',
  '1779203651858-63zyxujcy',
  '1779203692906-mysvlmkul',
  '1779203716149-6hphio1n2',
  '1779203729353-hv491x4j2',
  '1779203743349-slq1tjpjq',
  '1779203755398-5jbctff88',
  '1779203766417-2wnmmhvmr',
  '1779203775457-dhsh3x0qf',
  '1779203784261-re5qn2afl',
  '1779203793761-301pd2cy1',
  '1779203810658-bgdsjtl77',
] as const;

const GAS_L4_001_ASSEMBLIES = [
  '1779206823545-ecsn3zmmg',
  '1779206837654-o4tmq6c8i',
  '1779206857485-s7m8p8jz8',
  '1779206878981-skura2wvs',
  '1779206890629-sibqk00yi',
  '1779206899501-n4ijb632x',
  '1779206913957-9nmczo2wf',
  '1779206922117-abjca3sg4',
] as const;

const HNG_L4_001_ASSEMBLIES = ['1779201439295-xj4pnlgup'] as const;

const DWS_A_001_ASSEMBLIES = [
  '1779269483965-1x1hyc60a',
  '1779269502360-j5q4xti8h',
  '1779269547883-1ynlyl0nh',
  '1779269615976-r7gjp63tw',
  '1779269629775-d28l0tzv5',
  '1779269674635-j1m517j15',
] as const;

const WORKERS = ['WRK-001', 'WRK-002', 'WRK-003', 'WRK-004'] as const;

function daysAgo(days: number, hours = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() - hours);
  return date.toISOString();
}

function copperFullyComplete(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(6 + (index % 2), 2),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-assembling',
      status: 'Complete',
      completedAt: daysAgo(4 + (index % 2), 4),
      workerId: WORKERS[(index + 1) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-shipping',
      status: 'Complete',
      completedAt: daysAgo(1 + (index % 2), 6),
      workerId: WORKERS[(index + 2) % WORKERS.length],
    },
  ];
}

function copperAtCutting(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress', 'Complete'];
  const status = modes[index % modes.length];
  const entry: AssemblyCheckpointStatus = { assemblyId, checkpointId: 'cp-cutting', status };
  if (status === 'InProgress') {
    entry.startedAt = daysAgo(0, 4 + (index % 5));
    entry.workerId = WORKERS[index % WORKERS.length];
  }
  if (status === 'Complete') {
    entry.completedAt = daysAgo(1 + (index % 2), index % 8);
    entry.workerId = WORKERS[index % WORKERS.length];
  }
  return [entry];
}

function copperAtAssembling(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress', 'Complete'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(2 + (index % 3), index % 6),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-assembling',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 2 + (index % 4)), workerId: WORKERS[(index + 1) % WORKERS.length] }
        : {}),
      ...(status === 'Complete'
        ? { completedAt: daysAgo(0, 8 + (index % 5)), workerId: WORKERS[(index + 1) % WORKERS.length] }
        : {}),
    },
  ];
}

function copperAtShipping(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress', 'Complete'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(5 + (index % 2), 2),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-assembling',
      status: 'Complete',
      completedAt: daysAgo(3 + (index % 2), 4),
      workerId: WORKERS[(index + 1) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-shipping',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 1 + (index % 3)), workerId: WORKERS[(index + 2) % WORKERS.length] }
        : {}),
      ...(status === 'Complete'
        ? { completedAt: daysAgo(1, 6 + (index % 4)), workerId: WORKERS[(index + 2) % WORKERS.length] }
        : {}),
    },
  ];
}

function carbonSteelComplete(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const checkpoints = ['cp-cutting', 'cp-fitting', 'cp-welding', 'cp-qa', 'cp-shipping'] as const;
  return checkpoints.map((checkpointId, checkpointIndex) => ({
    assemblyId,
    checkpointId,
    status: 'Complete' as const,
    completedAt: daysAgo(14 - checkpointIndex * 2, (index + checkpointIndex) % 8),
    workerId: WORKERS[(index + checkpointIndex) % WORKERS.length],
  }));
}

function carbonSteelAtCutting(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress'];
  const status = modes[index % modes.length];
  const entry: AssemblyCheckpointStatus = { assemblyId, checkpointId: 'cp-cutting', status };
  if (status === 'InProgress') {
    entry.startedAt = daysAgo(0, 3 + (index % 4));
    entry.workerId = WORKERS[index % WORKERS.length];
  }
  return [entry];
}

function carbonSteelAtFitting(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(4 + (index % 2), index % 6),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-fitting',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 2 + (index % 3)), workerId: WORKERS[(index + 1) % WORKERS.length] }
        : {}),
    },
  ];
}

function carbonSteelAtWelding(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(6, 2),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-fitting',
      status: 'Complete',
      completedAt: daysAgo(4, 4),
      workerId: WORKERS[(index + 1) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-welding',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 1 + (index % 4)), workerId: WORKERS[(index + 2) % WORKERS.length] }
        : {}),
    },
  ];
}

function carbonSteelAtQa(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(8, 1),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-fitting',
      status: 'Complete',
      completedAt: daysAgo(6, 3),
      workerId: WORKERS[(index + 1) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-welding',
      status: 'Complete',
      completedAt: daysAgo(4, 5),
      workerId: WORKERS[(index + 2) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-qa',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 2), workerId: WORKERS[(index + 3) % WORKERS.length] }
        : {}),
    },
  ];
}

function carbonSteelAtShipping(assemblyId: string, index: number): AssemblyCheckpointStatus[] {
  const modes: AssemblyCheckpointStatus['status'][] = ['Queued', 'InProgress'];
  const status = modes[index % modes.length];
  return [
    {
      assemblyId,
      checkpointId: 'cp-cutting',
      status: 'Complete',
      completedAt: daysAgo(10, 2),
      workerId: WORKERS[index % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-fitting',
      status: 'Complete',
      completedAt: daysAgo(8, 4),
      workerId: WORKERS[(index + 1) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-welding',
      status: 'Complete',
      completedAt: daysAgo(6, 1),
      workerId: WORKERS[(index + 2) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-qa',
      status: 'Complete',
      completedAt: daysAgo(3, 3),
      workerId: WORKERS[(index + 3) % WORKERS.length],
    },
    {
      assemblyId,
      checkpointId: 'cp-shipping',
      status,
      ...(status === 'InProgress'
        ? { startedAt: daysAgo(0, 1), workerId: WORKERS[index % WORKERS.length] }
        : {}),
    },
  ];
}

function hangersAtShipping(assemblyId: string): AssemblyCheckpointStatus[] {
  return [
    {
      assemblyId,
      checkpointId: 'cp-assembling',
      status: 'Complete',
      completedAt: daysAgo(2, 3),
      workerId: WORKERS[1],
    },
    {
      assemblyId,
      checkpointId: 'cp-shipping',
      status: 'InProgress',
      startedAt: daysAgo(0, 5),
      workerId: WORKERS[2],
    },
  ];
}

function buildWorkPackageUnitCheckpointSeed(): WorkPackageUnitCheckpointStatus[] {
  return [
    {
      workPackageId: 'wp-1779185468557-yuyt80',
      checkpointId: 'cp-welding',
      status: 'InProgress',
      startedAt: daysAgo(0, 4),
      workerId: WORKERS[1],
    },
    {
      workPackageId: 'wp-1779186075419-a790nu',
      checkpointId: 'cp-cutting',
      status: 'Queued',
    },
    {
      workPackageId: 'wp-1779187282100-ne5so6',
      checkpointId: 'cp-cutting',
      status: 'InProgress',
      startedAt: daysAgo(0, 3),
      workerId: WORKERS[0],
    },
    {
      workPackageId: 'wp-1779187392539-zd4um9',
      checkpointId: 'cp-shipping',
      status: 'Complete',
      completedAt: daysAgo(1, 4),
      workerId: WORKERS[3],
    },
    {
      workPackageId: 'wp-1779187887409-7fpsmt',
      checkpointId: 'cp-assembling',
      status: 'Queued',
    },
    {
      workPackageId: 'wp-1779266168830-kx5slm',
      checkpointId: 'cp-fitting',
      status: 'InProgress',
      startedAt: daysAgo(0, 2),
      workerId: WORKERS[2],
    },
    {
      workPackageId: 'wp-1779267238720-bu70dc',
      checkpointId: 'cp-assembling',
      status: 'InProgress',
      startedAt: daysAgo(0, 1),
      workerId: WORKERS[3],
    },
  ];
}

function buildShopStatusSeed(): AssemblyCheckpointStatus[] {
  const seed: AssemblyCheckpointStatus[] = [];

  // HWS-L4-001 (In Progress): spread across copper workflow with more completed assemblies
  HWS_L4_001_ASSEMBLIES.slice(0, 3).forEach((id, index) => seed.push(...copperFullyComplete(id, index)));
  HWS_L4_001_ASSEMBLIES.slice(3, 5).forEach((id, index) => seed.push(...copperAtShipping(id, index + 3)));
  HWS_L4_001_ASSEMBLIES.slice(5, 13).forEach((id, index) => seed.push(...copperAtAssembling(id, index)));
  HWS_L4_001_ASSEMBLIES.slice(13, 20).forEach((id, index) => seed.push(...copperAtCutting(id, index)));

  // HWR-L4-001 (Ready): mostly early cutting, a few at assembling
  HWR_L4_001_ASSEMBLIES.slice(0, 12).forEach((id, index) => seed.push(...copperAtCutting(id, index)));
  HWR_L4_001_ASSEMBLIES.slice(12, 15).forEach((id, index) => seed.push(...copperAtAssembling(id, index)));

  // GAS-L4-001 (carbon steel): spread across cutting, fitting, welding, QA, and shipping
  GAS_L4_001_ASSEMBLIES.slice(0, 1).forEach((id, index) => seed.push(...carbonSteelAtCutting(id, index)));
  GAS_L4_001_ASSEMBLIES.slice(1, 2).forEach((id, index) => seed.push(...carbonSteelAtFitting(id, index)));
  GAS_L4_001_ASSEMBLIES.slice(2, 4).forEach((id, index) => seed.push(...carbonSteelAtWelding(id, index)));
  GAS_L4_001_ASSEMBLIES.slice(4, 6).forEach((id, index) => seed.push(...carbonSteelAtQa(id, index)));
  GAS_L4_001_ASSEMBLIES.slice(6, 7).forEach((id, index) => seed.push(...carbonSteelAtShipping(id, index)));
  GAS_L4_001_ASSEMBLIES.slice(7, 8).forEach((id, index) => seed.push(...carbonSteelComplete(id, index + 7)));

  // HNG-L4-001 (In Progress): hangers workflow at shipping
  HNG_L4_001_ASSEMBLIES.forEach((id) => seed.push(...hangersAtShipping(id)));

  // DWS-A-001 (University Science): copper workflow across cutting, assembling, shipping
  DWS_A_001_ASSEMBLIES.slice(0, 2).forEach((id, index) => seed.push(...copperAtCutting(id, index)));
  DWS_A_001_ASSEMBLIES.slice(2, 4).forEach((id, index) => seed.push(...copperAtAssembling(id, index)));
  DWS_A_001_ASSEMBLIES.slice(4, 6).forEach((id, index) => seed.push(...copperAtShipping(id, index)));

  return seed;
}

/** Assembly checkpoint statuses keyed to real Westminster assembly IDs. */
export const SHOP_STATUS_SEED: AssemblyCheckpointStatus[] = buildShopStatusSeed();

/** Single-unit checkpoint status for assembly-less released work packages. */
export const WORK_PACKAGE_UNIT_CHECKPOINT_SEED: WorkPackageUnitCheckpointStatus[] =
  buildWorkPackageUnitCheckpointSeed();

const unitCheckpointByWorkPackageId = new Map(
  WORK_PACKAGE_UNIT_CHECKPOINT_SEED.map((entry) => [entry.workPackageId, entry])
);

export function getWorkPackageUnitCheckpoint(
  workPackageId: string
): WorkPackageUnitCheckpointStatus | undefined {
  return unitCheckpointByWorkPackageId.get(workPackageId);
}

/** Work package IDs covered by assembly-level or unit-level checkpoint seed. */
export function getSeededWorkPackageIds(): string[] {
  return [...PIPE_SHOP_RELEASED_WORK_PACKAGE_IDS];
}
