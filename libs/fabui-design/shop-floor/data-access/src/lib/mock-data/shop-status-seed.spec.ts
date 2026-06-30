import { SHOP_STATUS_SEED } from './shop-status-seed';

describe('shop-status-seed', () => {
  it('should seed checkpoint statuses for real Westminster assembly IDs', () => {
    expect(SHOP_STATUS_SEED.length).toBeGreaterThanOrEqual(60);
    expect(SHOP_STATUS_SEED.every((entry) => !entry.assemblyId.startsWith('assy-'))).toBe(true);
  });

  it('should cover HWS, HWR, GAS, and HNG work package assemblies', () => {
    const assemblyIds = new Set(SHOP_STATUS_SEED.map((entry) => entry.assemblyId));

    expect(assemblyIds.has('1779200636463-xobpss4u5')).toBe(true);
    expect(assemblyIds.has('1779203068266-80ek3tpom')).toBe(true);
    expect(assemblyIds.has('1779206823545-ecsn3zmmg')).toBe(true);
    expect(assemblyIds.has('1779201439295-xj4pnlgup')).toBe(true);
  });

  it('should include varied kanban column statuses', () => {
    const statuses = new Set(SHOP_STATUS_SEED.map((entry) => entry.status));
    expect(statuses.has('Queued')).toBe(true);
    expect(statuses.has('InProgress')).toBe(true);
    expect(statuses.has('Complete')).toBe(true);
  });

  it('should progress GAS assemblies through the carbon steel workflow', () => {
    const gasAssembly = '1779206823545-ecsn3zmmg';
    const gasStatuses = SHOP_STATUS_SEED.filter((entry) => entry.assemblyId === gasAssembly);
    const checkpointIds = gasStatuses.map((entry) => entry.checkpointId);

    expect(checkpointIds).toEqual(['cp-cutting', 'cp-fitting', 'cp-welding', 'cp-qa', 'cp-shipping']);
    expect(gasStatuses.every((entry) => entry.status === 'Complete')).toBe(true);
  });
});
