import { CostLibrariesLoaded } from './costlibraries.actions';
import { CostLibrariesState, CostLibrary, initialState, costLibrariesReducer } from './costlibraries.reducer';

describe('Costlibraries Reducer', () => {
  const getCostlibrariesId = it => it['id'];
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = '', IsOnline: boolean): CostLibrary => ({
      id,
      name: name || `name-${id}`,
      isOnline: false
    });
  });

  describe('valid Costlibraries actions ', () => {
    it('should return set the list of known Costlibraries', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA'), createCostlibraries('PRODUCT-zzz')];
      const action = new CostLibrariesLoaded(costlibrariess);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);
      const selId: string = getCostlibrariesId(result.costLibraryList[1]);

      expect(result.loaded).toBe(true);
      expect(result.costLibraryList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costLibrariesReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
