import { AssemblyTakeoffPartialState, AssemblyTakeoffState, ASSEMBLY_TAKEOFF_FEATURE_KEY, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffSelectors from './assembly-takeoff.selectors';
import cloneDeep from 'lodash/cloneDeep';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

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
      const items = <any>[{ itemId: 1}, { itemId: 2}];
      featureState.assemblyItems = items;
      const result = AssemblyTakeoffSelectors.getAssemblyItems(storeState);

      expect(result).toEqual(items);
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

  describe('getAssemblyAnnotationGroupId', () => {
    it('should return the assembly annotationGroupId', () => {
      featureState.annotationGroupId = "fake_id";

      const result = AssemblyTakeoffSelectors.getAssemblyAnnotationGroupId(storeState);

      expect(result).toEqual("fake_id");
    });
  });
});
