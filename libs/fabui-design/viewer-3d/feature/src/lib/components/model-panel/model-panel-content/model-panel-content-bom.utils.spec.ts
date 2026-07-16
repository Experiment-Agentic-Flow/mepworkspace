import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

import { ModelPanelBomPart } from './model-panel-content.models';
import { enrichBomPartsWithAssemblies, enrichBomPartsWithWorkPackages } from './model-panel-content-bom.utils';

/**
 * BOM enrichment matches parts to assemblies/WPs by deriving each part's IFC
 * GUID from its Revit UniqueId (review A8) — no connectivity index involved.
 * The (UID, GUID) pair below is live-verified against a real TRB model
 * (see revit-unique-id.helpers.spec.ts).
 */
const UID = 'c3cb7a17-a1f1-4ec2-b61b-75209fa47499-0025503e';
const GUID = '33oteNeV5EmhORTI2VWIId';
const OTHER_UID = '60ed2d8c-3943-4e8a-a334-fd947d5d9a5a-00255160';

function part(overrides: Partial<ModelPanelBomPart> = {}): ModelPanelBomPart {
  return {
    id: 'p1',
    name: 'Pipe',
    revitElementIds: [UID],
    ...overrides,
  } as ModelPanelBomPart;
}

describe('model-panel-content-bom.utils enrichment (review A8)', () => {
  describe('enrichBomPartsWithAssemblies', () => {
    it('stamps assemblyId when a part derives to a GUID in the assembly itemIds', () => {
      const assemblies = [
        { fabItemType: 'assembly', id: 'assy-1', name: 'A1', itemIds: [`m1.trb-${GUID}`] },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithAssemblies([part()], assemblies);

      expect(enriched.assemblyId).toBe('assy-1');
    });

    it('walks the assembly children hierarchy', () => {
      const assemblies = [
        {
          fabItemType: 'assembly',
          id: 'assy-parent',
          name: 'A',
          children: [{ fabItemType: 'lc', id: 'lc-1', name: 'lc', itemIds: [`m1.trb-${GUID}`] }],
        },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithAssemblies([part()], assemblies);

      expect(enriched.assemblyId).toBe('assy-parent');
    });

    it('leaves parts untouched when nothing matches or ids are numeric-era', () => {
      const assemblies = [
        { fabItemType: 'assembly', id: 'assy-1', name: 'A1', itemIds: ['m1.trb-3748'] },
      ] as unknown as IFabItem[];

      const input = [part(), part({ id: 'p2', revitElementIds: [OTHER_UID] })];
      const enriched = enrichBomPartsWithAssemblies(input, assemblies);

      expect(enriched[0].assemblyId).toBeUndefined();
      expect(enriched[1].assemblyId).toBeUndefined();
    });

    it('keeps an existing assemblyId', () => {
      const assemblies = [
        { fabItemType: 'assembly', id: 'assy-1', name: 'A1', itemIds: [`m1.trb-${GUID}`] },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithAssemblies([part({ assemblyId: 'existing' })], assemblies);

      expect(enriched.assemblyId).toBe('existing');
    });

    it('returns the input untouched for empty assemblies', () => {
      const input = [part()];

      expect(enrichBomPartsWithAssemblies(input, [])).toBe(input);
    });
  });

  describe('enrichBomPartsWithWorkPackages', () => {
    it('stamps workPackageId (and lowercased WP status) from the child hierarchy', () => {
      const wps = [
        {
          fabItemType: 'wp',
          id: 'wp-1',
          name: 'WP 1',
          fabDataWorkPackage: { status: 'Planned' },
          children: [{ fabItemType: 'lc', id: 'lc-1', name: 'lc', itemIds: [`m1.trb-${GUID}`] }],
        },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithWorkPackages([part()], wps);

      expect(enriched.workPackageId).toBe('wp-1');
      expect(enriched.status).toBe('planned');
    });

    it('ignores WP-level itemIds (they reference assemblies, not elements)', () => {
      const wps = [
        { fabItemType: 'wp', id: 'wp-1', name: 'WP 1', itemIds: [`m1.trb-${GUID}`] },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithWorkPackages([part()], wps);

      expect(enriched.workPackageId).toBeUndefined();
    });

    it('keeps an existing workPackageId', () => {
      const wps = [
        {
          fabItemType: 'wp',
          id: 'wp-1',
          name: 'WP 1',
          children: [{ fabItemType: 'lc', id: 'lc-1', name: 'lc', itemIds: [`m1.trb-${GUID}`] }],
        },
      ] as unknown as IFabItem[];

      const [enriched] = enrichBomPartsWithWorkPackages([part({ workPackageId: 'existing' })], wps);

      expect(enriched.workPackageId).toBe('existing');
    });
  });
});
