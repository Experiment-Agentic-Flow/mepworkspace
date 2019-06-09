import { CosttypesLoaded } from './costtypes.actions';
import { CosttypesState, CostType, initialCostTypeState, costtypesReducer } from './costtypes.reducer';


//TODO: Implementation in progress - Remove skip (x)describe when it has ready
xdescribe('Costtypes Reducer', () => {
  const getCosttypesId = it => it['id'];
  let createCosttypes;

  beforeEach(() => {
    createCosttypes = (id: string, name = '', type: string, datemodified: Date, isNewCostCategory: boolean): CostType => ({
      id,
      name: name || `name-${id}`,
      type,
      lastModified: datemodified,
      isNewCostCategory
    });
  });

  xdescribe('valid Costtypes actions ', () => {
    it('should return set the list of known Costtypes', () => {
      const costtypess = [createCosttypes('PRODUCT-AAA'), createCosttypes('PRODUCT-zzz')];
      const action = new CosttypesLoaded(costtypess);
      const result: CosttypesState = costtypesReducer(initialCostTypeState, action);
      const selId: string = getCosttypesId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  xdescribe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costtypesReducer(initialCostTypeState, action);

      expect(result).toBe(initialCostTypeState);
    });
  });
});
