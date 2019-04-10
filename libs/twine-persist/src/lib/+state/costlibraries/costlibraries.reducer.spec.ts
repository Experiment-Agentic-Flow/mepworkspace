import { CostlibrariesLoaded } from './costlibraries.actions';
import { CostlibrariesState, CostLibrary, initialState, costlibrariesReducer } from './costlibraries.reducer';

describe('Costlibraries Reducer', () => {
  const getCostlibrariesId = it => it['id'];
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = ''): CostLibrary => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Costlibraries actions ', () => {
    it('should return set the list of known Costlibraries', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA'), createCostlibraries('PRODUCT-zzz')];
      const action = new CostlibrariesLoaded(costlibrariess);
      const result: CostlibrariesState = costlibrariesReducer(initialState, action);
      const selId: string = getCostlibrariesId(result.costLibraryList[1]);

      expect(result.loaded).toBe(true);
      expect(result.costLibraryList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costlibrariesReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
