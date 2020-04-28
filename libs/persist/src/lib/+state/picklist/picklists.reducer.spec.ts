import { PicklistsLoaded, StartGettingPricing, ResetSelectedSize } from './picklists.actions';
import { PicklistsState, initialPicklistState, picklistsReducer } from './picklists.reducer';

describe('Picklists Reducer', () => {
  const getPicklistsId = it => it['id'];
  let createPicklists;

  // beforeEach(() => {
  //   createPicklists = (id: string, name = ''): SystemSetupViewModel => ({
  //     id,
  //     name: name || `name-${id}`
  //   });
  // });

  xdescribe('valid Picklists actions ', () => {
    it('should return set the list of known Picklists', () => {
      const picklistss = [createPicklists('PRODUCT-AAA'), createPicklists('PRODUCT-zzz')];
      const action = new PicklistsLoaded(picklistss);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);
      const selId: string = getPicklistsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  it('should set the isGettingPricing on true on StartGettingPricing', () => {
    const previousState: PicklistsState = <any>{
      isGettingPricing: false
    };

    const action = new StartGettingPricing();
    const result: PicklistsState = picklistsReducer(previousState, action);

    expect(result.isGettingPricing).toBe(true);
  });

  it('should set selectedItemSizes and selectedItemSize to null on ResetSelectedSize', () => {
    const previousState: PicklistsState = <any>{
      selectedItemSizes: ['1/2'],
      selectedItemSize: '1/2'
    };

    const action = new ResetSelectedSize();
    const result: PicklistsState = picklistsReducer(previousState, action);

    expect(result.selectedItemSizes).toEqual([]);
    expect(result.selectedItemSize).toBeNull();
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = picklistsReducer(initialPicklistState, action);

      expect(result).toBe(initialPicklistState);
    });
  });
});
