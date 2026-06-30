import { AssemblyCheckpointStatus } from '../models/checkpoint.model';

/**
 * Real assembly IDs from Westminster seed (`model-work-packages.mock.ts`).
 * Grouped by owning work package for logical checkpoint progression.
 */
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
  '1779200980254-0pnhcvdjr',
  '1779201005498-towj8nrk4',
  '1779201010798-lrma0qxan',
  '1779201013870-l64g4y1ky',
  '1779201018462-3xfywl142',
  '1779201047022-4rxfopy9o',
  '1779201052006-jo7zz9qux',
  '1779201084984-x1dfp5zqz',
  '1779201180845-8rb2ezwzg',
  '1779201196429-8gfx24n1s',
  '1779201203597-q1z83oo5s',
  '1779201226292-nbswt5ulw',
  '1779201233460-887ja3zvl',
  '1779201248548-w4r7j5f2c',
  '1779201255776-97kip9ttj',
  '1779201264304-nrhwsfzjp',
  '1779201278880-zsqepl99u',
  '1779201303496-8cxe7nsds',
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

const WORKERS = ['WRK-001', 'WRK-002', 'WRK-003', 'WRK-004'] as const;

function daysAgo(days: number, hours = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() - hours);
  return date.toISOString();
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

function buildShopStatusSeed(): AssemblyCheckpointStatus[] {
  const seed: AssemblyCheckpointStatus[] = [];

  HWS_L4_001_ASSEMBLIES.slice(0, 5).forEach((id, index) => seed.push(...copperAtShipping(id, index)));
  HWS_L4_001_ASSEMBLIES.slice(5, 15).forEach((id, index) => seed.push(...copperAtAssembling(id, index)));
  HWS_L4_001_ASSEMBLIES.slice(15, 30).forEach((id, index) => seed.push(...copperAtCutting(id, index)));

  HWR_L4_001_ASSEMBLIES.forEach((id, index) => seed.push(...copperAtCutting(id, index + 10)));

  GAS_L4_001_ASSEMBLIES.forEach((id, index) => seed.push(...carbonSteelComplete(id, index)));

  HNG_L4_001_ASSEMBLIES.forEach((id) => seed.push(...hangersAtShipping(id)));

  return seed;
}

/** Assembly checkpoint statuses keyed to real Westminster assembly IDs. */
export const SHOP_STATUS_SEED: AssemblyCheckpointStatus[] = buildShopStatusSeed();
