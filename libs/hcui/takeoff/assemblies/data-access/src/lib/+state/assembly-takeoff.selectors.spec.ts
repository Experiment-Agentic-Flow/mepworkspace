import {
  AssemblyTakeoffPartialState,
  AssemblyTakeoffState,
  ASSEMBLY_TAKEOFF_FEATURE_KEY,
  initialState,
} from './assembly-takeoff.reducer';
import * as AssemblyTakeoffSelectors from './assembly-takeoff.selectors';
import { cloneDeep } from 'lodash';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('Assembly Takeoff Selectors', () => {
  let storeState: AssemblyTakeoffPartialState;
  let featureState: AssemblyTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep(initialState);
    storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };
  });

  describe('getAssemblyTakeoffState', () => {
    it('should return the feature state', () => {
      const result = AssemblyTakeoffSelectors.getAssemblyTakeoffState(storeState);

      expect(result).toEqual(featureState);
    });
  });

  describe('getAssemblyCatalog', () => {
    it('should return the assembly catalog', () => {
      featureState.contentCatalog = 'Assemblies';

      const result = AssemblyTakeoffSelectors.getAssemblyCatalog(storeState);

      expect(result).toEqual('Assemblies');
    });
  });

  describe('getAssemblyType', () => {
    it('should return the assembly type', () => {
      featureState.assemblyType = AssemblyType.LengthAndCount;

      const result = AssemblyTakeoffSelectors.getAssemblyType(storeState);

      expect(result).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('getAssemblyItems', () => {
    it('should return the assembly items', () => {
      const items = <any>[{ itemId: 1 }, { itemId: 2 }];
      featureState.assemblyItems = items;
      const result = AssemblyTakeoffSelectors.getAssemblyItems(storeState);

      expect(result).toEqual(items);
    });
  });

  describe('getPreviewAssemblyItems', () => {
    it('should return the preview assembly items', () => {
      const items = <any>[{ assemblyItemId: 'preview-1' }, { assemblyItemId: 'preview-2' }];
      featureState.previewItems = items;

      const result = AssemblyTakeoffSelectors.getPreviewAssemblyItems(storeState);

      expect(result).toEqual(items);
    });

    it('should return an empty array by default', () => {
      const result = AssemblyTakeoffSelectors.getPreviewAssemblyItems(storeState);

      expect(result).toEqual([]);
    });
  });

  describe('getPreviewTotalPrice', () => {
    it('should return the preview total price', () => {
      featureState.previewTotalPrice = 99.95;

      const result = AssemblyTakeoffSelectors.getPreviewTotalPrice(storeState);

      expect(result).toEqual(99.95);
    });
  });

  describe('getPreviewTotalLabor', () => {
    it('should return the preview total labor', () => {
      featureState.previewTotalLabor = 3.75;

      const result = AssemblyTakeoffSelectors.getPreviewTotalLabor(storeState);

      expect(result).toEqual(3.75);
    });
  });

  describe('getAssemblyCount', () => {
    it('should return the assembly count', () => {
      featureState.assemblyCount = 42;

      const result = AssemblyTakeoffSelectors.getAssemblyCount(storeState);

      expect(result).toEqual(42);
    });
  });

  describe('getAssemblyLength', () => {
    it('should return the assembly length', () => {
      featureState.assemblyLength = 84;

      const result = AssemblyTakeoffSelectors.getAssemblyLength(storeState);

      expect(result).toEqual(84);
    });
  });

  describe('getIsAllAbsoluteAssembly ', () => {
    it('should return true if it is an all absolute assembly', () => {
      featureState.isAllAbsoluteAssembly = true;

      const result = AssemblyTakeoffSelectors.getIsAllAbsoluteAssembly(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getIsAssemblyDefinitionChanged', () => {
    it('should return false when assemblyChanges is undefined', () => {
      featureState.assemblyChanges = undefined as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(false);
    });

    it('should return false when all assemblyChanges fields are empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(false);
    });

    it('should return true when header description modified', () => {
      featureState.assemblyChanges = {
        headerUpdates: { description: 'new-description' },
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(true);
    });

    it('should return false when header count/length modified', () => {
      featureState.assemblyChanges = {
        headerUpdates: { count: 1, length: 2 },
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(false);
    });

    it('should return true when newComponents is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: { id1: {} },
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(true);
    });

    it('should return true when componentUpdates is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: { id2: {} },
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(true);
    });

    it('should return true when deletedComponentIds is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [1],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getIsAssemblyDefinitionChanged(storeState);

      expect(result).toBe(true);
    });
  });

  describe('gethasUnsavedChanges', () => {
    it('should return false when assemblyChanges is undefined', () => {
      featureState.assemblyChanges = undefined as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(false);
    });

    it('should return false when all assemblyChanges fields are empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(false);
    });

    it('should return true when any header updates exist', () => {
      featureState.assemblyChanges = {
        headerUpdates: { count: 1 },
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(true);
    });

    it('should return true when newComponents is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: { id1: {} },
        componentUpdates: {},
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(true);
    });

    it('should return true when componentUpdates is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: { id2: {} },
        deletedComponentIds: [],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(true);
    });

    it('should return true when deletedComponentIds is not empty', () => {
      featureState.assemblyChanges = {
        headerUpdates: {},
        newComponents: {},
        componentUpdates: {},
        deletedComponentIds: [1],
      } as any;
      storeState = { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: featureState };

      const result = AssemblyTakeoffSelectors.getHasUnsavedChanges(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getParallelRuns', () => {
    it('should return the assembly parallel runs', () => {
      featureState.assemblyParallelRuns = 4;

      const result = AssemblyTakeoffSelectors.getAssemblyParallelRuns(storeState);

      expect(result).toEqual(4);
    });
  });

  describe('getSpecializedAssemblyDescription', () => {
    it('should return the specialized assembly description', () => {
      featureState.specializedAssemblyDescription = 'My specialized description';

      const result = AssemblyTakeoffSelectors.getSpecializedAssemblyDescription(storeState);

      expect(result).toEqual('My specialized description');
    });

    it('should return undefined when no description is set', () => {
      featureState.specializedAssemblyDescription = undefined;

      const result = AssemblyTakeoffSelectors.getSpecializedAssemblyDescription(storeState);

      expect(result).toBeUndefined();
    });
  });

  describe('specialized stage item selectors', () => {
    it('should return specialized items', () => {
      const items = [
        { id: 'acc-1', category: AssemblyCategory.SpecializedAccessories },
        { id: 'wire-1', category: AssemblyCategory.SpecializedWiring },
      ] as any;
      featureState.specializedItems = items;

      const result = AssemblyTakeoffSelectors.getSpecializedItems(storeState);

      expect(result).toEqual(items);
    });

    it('should return only accessories items', () => {
      featureState.specializedItems = [
        { id: 'acc-1', category: AssemblyCategory.SpecializedAccessories },
        { id: 'wire-1', category: AssemblyCategory.SpecializedWiring },
      ] as any;

      const result = AssemblyTakeoffSelectors.getSpecializedAccessoriesItems(storeState);

      expect(result).toEqual([{ id: 'acc-1', category: AssemblyCategory.SpecializedAccessories }]);
    });

    it('should return only wiring items', () => {
      featureState.specializedItems = [
        { id: 'acc-1', category: AssemblyCategory.SpecializedAccessories },
        { id: 'wire-1', category: AssemblyCategory.SpecializedWiring },
      ] as any;

      const result = AssemblyTakeoffSelectors.getSpecializedWiringItems(storeState);

      expect(result).toEqual([{ id: 'wire-1', category: AssemblyCategory.SpecializedWiring }]);
    });
  });

  describe('getAssemblyKey', () => {
    it('should return the assembly key', () => {
      featureState.key = 'My assembly key';

      const result = AssemblyTakeoffSelectors.getAssemblyKey(storeState);

      expect(result).toEqual('My assembly key');
    });
  });

  describe('getAssemblyCategory', () => {
    it('should return the assembly category', () => {
      featureState.assemblyCategory = AssemblyCategory.SpecializedBase;

      const result = AssemblyTakeoffSelectors.getAssemblyCategory(storeState);

      expect(result).toEqual(AssemblyCategory.SpecializedBase);
    });
  });
});
