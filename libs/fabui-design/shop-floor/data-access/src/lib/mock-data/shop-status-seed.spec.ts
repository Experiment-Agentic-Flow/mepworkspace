import {
  PIPE_SHOP_RELEASED_WORK_PACKAGE_IDS,
  SHOP_STATUS_SEED,
  WORK_PACKAGE_UNIT_CHECKPOINT_SEED,
  getSeededWorkPackageIds,
  getWorkPackageUnitCheckpoint,
} from './shop-status-seed';

describe('shop-status-seed', () => {
  it('should seed checkpoint statuses for real Westminster assembly IDs', () => {
    expect(SHOP_STATUS_SEED.length).toBeGreaterThanOrEqual(60);
    expect(SHOP_STATUS_SEED.every((entry) => !entry.assemblyId.startsWith('assy-'))).toBe(true);
  });

  it('should cover all 9 released pipe-shop work packages', () => {
    expect(getSeededWorkPackageIds()).toEqual([...PIPE_SHOP_RELEASED_WORK_PACKAGE_IDS]);
    expect(getSeededWorkPackageIds()).toHaveLength(9);
  });

  it('should seed unit checkpoint status for assembly-less work packages', () => {
    expect(WORK_PACKAGE_UNIT_CHECKPOINT_SEED).toHaveLength(7);
    expect(getWorkPackageUnitCheckpoint('wp-1779185468557-yuyt80')?.checkpointId).toBe('cp-welding');
    expect(getWorkPackageUnitCheckpoint('wp-1779187392539-zd4um9')?.checkpointId).toBe('cp-shipping');
    expect(getWorkPackageUnitCheckpoint('wp-1779187887409-7fpsmt')?.checkpointId).toBe('cp-assembling');
    expect(getWorkPackageUnitCheckpoint('wp-1779266168830-kx5slm')?.checkpointId).toBe('cp-fitting');
    expect(getWorkPackageUnitCheckpoint('wp-1779267238720-bu70dc')?.checkpointId).toBe('cp-assembling');
    expect(getWorkPackageUnitCheckpoint('wp-1779187282100-ne5so6')?.checkpointId).toBe('cp-cutting');
  });

  it('should cover HWS, HWR, GAS, and HNG work package assemblies', () => {
    const assemblyIds = new Set(SHOP_STATUS_SEED.map((entry) => entry.assemblyId));

    expect(assemblyIds.has('1779200636463-xobpss4u5')).toBe(true);
    expect(assemblyIds.has('1779203068266-80ek3tpom')).toBe(true);
    expect(assemblyIds.has('1779203810658-bgdsjtl77')).toBe(true);
    expect(assemblyIds.has('1779206823545-ecsn3zmmg')).toBe(true);
    expect(assemblyIds.has('1779201439295-xj4pnlgup')).toBe(true);
  });

  it('should include varied kanban column statuses', () => {
    const statuses = new Set(SHOP_STATUS_SEED.map((entry) => entry.status));
    expect(statuses.has('Queued')).toBe(true);
    expect(statuses.has('InProgress')).toBe(true);
    expect(statuses.has('Complete')).toBe(true);
  });

  it('should progress GAS assemblies through the carbon steel workflow at varied stages', () => {
    const gasAssembly = '1779206823545-ecsn3zmmg';
    const gasStatuses = SHOP_STATUS_SEED.filter((entry) => entry.assemblyId === gasAssembly);
    const checkpointIds = gasStatuses.map((entry) => entry.checkpointId);

    expect(checkpointIds).toEqual(['cp-cutting']);
    expect(gasStatuses[0].status).not.toBe('Complete');

    const fittingAssembly = '1779206837654-o4tmq6c8i';
    const fittingStatuses = SHOP_STATUS_SEED.filter((entry) => entry.assemblyId === fittingAssembly);
    expect(fittingStatuses.some((entry) => entry.checkpointId === 'cp-fitting')).toBe(true);

    const weldingAssembly = '1779206857485-s7m8p8jz8';
    const weldingStatuses = SHOP_STATUS_SEED.filter((entry) => entry.assemblyId === weldingAssembly);
    expect(weldingStatuses.some((entry) => entry.checkpointId === 'cp-welding')).toBe(true);
  });

  it('should seed DWS-A-001 assemblies across copper workflow stages', () => {
    const assemblyIds = new Set(SHOP_STATUS_SEED.map((entry) => entry.assemblyId));
    expect(assemblyIds.has('1779269483965-1x1hyc60a')).toBe(true);
    expect(assemblyIds.has('1779269674635-j1m517j15')).toBe(true);
  });

  it('should seed HWR-L4-001 mostly at cutting with some at assembling', () => {
    const hwrAssemblyIds = new Set(
      SHOP_STATUS_SEED.filter((entry) => entry.assemblyId.startsWith('1779203')).map((entry) => entry.assemblyId)
    );
    const atAssembling = SHOP_STATUS_SEED.filter(
      (entry) => hwrAssemblyIds.has(entry.assemblyId) && entry.checkpointId === 'cp-assembling'
    );
    const atCutting = SHOP_STATUS_SEED.filter(
      (entry) => hwrAssemblyIds.has(entry.assemblyId) && entry.checkpointId === 'cp-cutting'
    );

    expect(atCutting.length).toBeGreaterThan(atAssembling.length);
    expect(atAssembling.length).toBeGreaterThanOrEqual(3);
  });

  it('should include fully completed assemblies for workshop overview progress variety', () => {
    const fullyCompleteHws = SHOP_STATUS_SEED.filter(
      (entry) =>
        entry.assemblyId === '1779200636463-xobpss4u5' &&
        entry.checkpointId === 'cp-shipping' &&
        entry.status === 'Complete'
    );
    expect(fullyCompleteHws).toHaveLength(1);

    const fullyCompleteGas = SHOP_STATUS_SEED.filter(
      (entry) => entry.assemblyId === '1779206922117-abjca3sg4' && entry.checkpointId === 'cp-shipping'
    );
    expect(fullyCompleteGas.some((entry) => entry.status === 'Complete')).toBe(true);
  });
});
