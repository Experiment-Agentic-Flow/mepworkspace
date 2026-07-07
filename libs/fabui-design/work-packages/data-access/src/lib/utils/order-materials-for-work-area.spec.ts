import { orderMaterialsForWorkArea, getDisplayMaterialsForWorkArea } from './order-materials-for-work-area';

describe('orderMaterialsForWorkArea', () => {
  it('should put copper first when work area is copper', () => {
    const materials = ['Aluminum', 'Copper', 'PVC'] as const;
    expect(orderMaterialsForWorkArea([...materials], 'copper')).toEqual(['Copper', 'Aluminum', 'PVC']);
  });

  it('should put carbon-family metals first for carbon-steel', () => {
    const materials = ['Copper', 'Carbon', 'Aluminum', 'Stainless'] as const;
    expect(orderMaterialsForWorkArea([...materials], 'carbon-steel')).toEqual([
      'Carbon',
      'Stainless',
      'Copper',
      'Aluminum',
    ]);
  });

  it('should put aluminum first for duct work area', () => {
    const materials = ['Copper', 'Aluminum'] as const;
    expect(orderMaterialsForWorkArea([...materials], 'duct')).toEqual(['Aluminum', 'Copper']);
  });

  it('should return original order when no work area slug', () => {
    const materials = ['PVC', 'Copper'] as const;
    expect(orderMaterialsForWorkArea([...materials])).toEqual(['PVC', 'Copper']);
  });

  it('should return original order for tag-only work areas like hangers', () => {
    const materials = ['Carbon', 'Stainless'] as const;
    expect(orderMaterialsForWorkArea([...materials], 'hangers')).toEqual(['Carbon', 'Stainless']);
  });
});

describe('getDisplayMaterialsForWorkArea', () => {
  it('should cap display and compute overflow after ordering', () => {
    const materials = ['Aluminum', 'Copper', 'PVC', 'Carbon'] as const;
    const result = getDisplayMaterialsForWorkArea([...materials], 'copper', 2);
    expect(result.display).toEqual(['Copper', 'Aluminum']);
    expect(result.overflow).toBe(2);
    expect(result.overflowMaterials).toEqual(['PVC', 'Carbon']);
  });
});
