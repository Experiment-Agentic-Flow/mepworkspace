import { PicklistsState, picklistsReducer, initialPicklistState } from './picklists.reducer';
import * as PicklistsActions from './picklists.actions';

describe('Picklists Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = picklistsReducer(undefined, action);

    expect(newState).toBe(initialPicklistState);
  });

  describe('PicklistsLoaded', () => {
    it('should update picklists', () => {
      const picklistss = [<any>{ id: '1' }, <any>{ id: '2' }];
      const action = new PicklistsActions.PicklistsLoaded(picklistss);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.loaded).toBeTruthy();
      expect(result.list.length).toEqual(2);
      expect(result.list).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });
  });

  describe('PicklistsLoadedForTenant', () => {
    it('should update picklists for tenant', () => {
      const picklistss = [<any>{ id: '1' }, <any>{ id: '2' }];
      const action = new PicklistsActions.PicklistsLoadedForTenant(picklistss);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.loadedPicklistForTenant).toBeTruthy();
      expect(result.listPicklistForTenant.length).toEqual(2);
      expect(result.listPicklistForTenant).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });
  });

  describe('CreateSystem', () => {
    it('should update the create system status ', () => {
      const action = new PicklistsActions.CreateSystem([<any>{ id: '1' }, <any>{ id: '2' }]);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.creating).toBeTruthy();
    });
  });

  describe('CreateSystemCreated', () => {
    it('should update the list after system is created', () => {
      const state = {
        ...initialPicklistState,
        creating: true,
      };
      const action = new PicklistsActions.CreateSystemCreated([<any>{ id: '1' }, <any>{ id: '2' }]);
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.loaded).toBeTruthy();
      expect(result.creating).toBeFalsy();
      expect(result.list).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });
  });

  describe('DeleteSystemDeleted', () => {
    it('should remove the item from the list if payload item delete equal to true', () => {
      const state = {
        ...initialPicklistState,
        list: [<any>{ id: '1' }, <any>{ id: '2' }],
      };
      const action = new PicklistsActions.DeleteSystemDeleted([<any>{ id: '1' }, <any>{ id: '2', delete: true }]);
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.loaded).toBeTruthy();
      expect(result.list.length).toEqual(1);
      expect(result.list).toEqual([<any>{ id: '1' }]);
    });
  });

  describe('FlatSystemsLoaded', () => {
    it('should update the flat system list', () => {
      const action = new PicklistsActions.FlatSystemsLoaded([<any>{ id: '1' }, <any>{ id: '2' }]);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.loadedFlatSystems).toBeTruthy();
      expect(result.listFlatSystems).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });
  });

  describe('TakeoffPicklistSelected', () => {
    it('should assign the selected picklistid, should clear takeoffparts', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
        takeoffPicklistId: '1',
      };
      const action = new PicklistsActions.TakeoffPicklistSelected('2');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.takeoffPicklistId).toEqual('2');
      expect(result.listTakeoffParts).toBeNull();
    });

    it('should assign the selected picklistid, should not clear takeoffparts', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
        takeoffPicklistId: '1',
        loadedTakeoffParts: true,
      };
      const action = new PicklistsActions.TakeoffPicklistSelected('1');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.takeoffPicklistId).toEqual('1');
      expect(result.listTakeoffParts).toEqual([<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }]);
      expect(result.loadedTakeoffParts).toBeFalsy();
    });
  });

  describe('PartsLoaded', () => {
    it('should update the parts list', () => {
      const action = new PicklistsActions.PartsLoaded([<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }]);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.loadedTakeoffParts).toBeTruthy();
      expect(result.listTakeoffParts).toEqual([<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }]);
    });
  });

  describe('SetItemSizeList', () => {
    it('should select item sizes', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        listTakeoffParts: [
          <any>{ fittingEntryId: '1', sizes: ['1/2', '1/3'] },
          <any>{ fittingEntryId: '2', sizes: ['1/4', '1/5'] },
        ],
      };
      const action = new PicklistsActions.SetItemSizeList('1');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.selectedTakeoffItemId).toEqual('1');
      expect(result.selectedItemSizes).toEqual(['1/2', '1/3']);
    });
  });

  describe('TakeoffItemSelected', () => {
    it('should select item sizes', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        listTakeoffParts: [
          <any>{ fittingEntryId: '1', sizes: ['1/2', '1/3'] },
          <any>{ fittingEntryId: '2', sizes: ['1/4', '1/5'] },
        ],
        isCreatingJobItem: true,
      };
      const action = new PicklistsActions.TakeoffItemSelected('2');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.selectedTakeoffItemId).toEqual('2');
      expect(result.selectedItemSizes).toEqual(['1/4', '1/5']);
      expect(result.isCreatingJobItem).toBeFalsy();
    });
  });

  describe('CreateNewItem', () => {
    it('should set null value to customItemId when create new item', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        customItemId: '1',
      };
      const action = new PicklistsActions.CreateNewItem(<any>{ fittingEntryId: '1' });
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.customItemId).toBeNull();
    });
  });

  describe('CustomItemAdded', () => {
    it('should update customer item id after item added', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        customItemId: '1',
        isCreatingJobItem: true,
      };
      const action = new PicklistsActions.CustomItemAdded('2');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.customItemId).toEqual('2');
      expect(result.isCreatingJobItem).toBeFalsy();
    });
  });

  describe('ItemSizeSelected', () => {
    it('should set getting price flag when item item selected', () => {
      const action = new PicklistsActions.ItemSizeSelected('1/2', 1);
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.isGettingPricing).toBeTruthy();
    });
  });

  describe('SelectedItemPriceLoaded', () => {
    it('should update customer item id after item added', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        isGettingPricing: true,
      };
      const action = new PicklistsActions.SelectedItemPriceLoaded(<any>{ id: '1' }, '1/2');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.isGettingPricing).toBeFalsy();
      expect(result.takeoffItemPricing).toEqual(<any>{ id: '1' });
      expect(result.selectedItemSize).toEqual('1/2');
    });
  });

  describe('CreateNewBDItem', () => {
    it('should reset loaded takeoff parts when create new building data item', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        loadedTakeoffParts: true,
      };
      const action = new PicklistsActions.CreateNewBDItem(<any>{ fittingEntryId: '1' });
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.loadedTakeoffParts).toBeFalsy();
    });
  });

  describe('CreateNewJobItem', () => {
    it('should set job creating status when create new job item', () => {
      const action = new PicklistsActions.CreateNewJobItem(<any>{ fittingEntryId: '1' });
      const result: PicklistsState = picklistsReducer(initialPicklistState, action);

      expect(result.isCreatingJobItem).toBeTruthy();
    });
  });

  describe('ResetSelectedSize', () => {
    it('should reset selected size', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        selectedItemSize: '1/2',
        selectedItemSizes: ['1/2', '1/4'],
      };
      const action = new PicklistsActions.ResetSelectedSize();
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.selectedItemSize).toBeNull();
      expect(result.selectedItemSizes).toEqual([]);
    });
  });

  describe('UnloadPricing', () => {
    it('should unload current takeoff item pricing', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        takeoffItemPricing: <any>{ fittingId: 1 },
      };
      const action = new PicklistsActions.UnloadPricing();
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.takeoffItemPricing).toBeNull();
    });
  });

  describe('ResetSelectedPicklist', () => {
    it('should reset selected picklist', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        selectedItemSizes: ['1/2', '1/4'],
        listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
        loadedTakeoffParts: true,
        takeoffPicklistId: '1',
      };
      const action = new PicklistsActions.ResetSelectedPicklist();
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.selectedItemSizes).toEqual([]);
      expect(result.listTakeoffParts).toEqual([]);
      expect(result.loadedTakeoffParts).toBeFalsy();
      expect(result.takeoffPicklistId).toBeNull();
    });
  });

  describe('CustomSizeAdded', () => {
    it('should update the sizes for the selected takeoff item', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        selectedItemSizes: ['1/2', '1/4'],
        listTakeoffParts: [
          <any>{ fittingEntryId: '1', sizes: ['1/2', '1/4'] },
          <any>{ fittingEntryId: '2', sizes: ['1/3', '1/5'] },
        ],
        selectedTakeoffItemId: '1',
      };
      const action = new PicklistsActions.CustomSizeAdded(['2/3', '2/5'], '1', '1');
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.selectedItemSizes).toEqual(['2/3', '2/5']);
      expect(result.listTakeoffParts[1]).toEqual(<any>{ fittingEntryId: '1', sizes: ['2/3', '2/5'] });
    });
  });

  describe('StartGettingPricing', () => {
    it('should set getting pricing status as true', () => {
      const state: PicklistsState = {
        ...initialPicklistState,
        isGettingPricing: false,
      };
      const action = new PicklistsActions.StartGettingPricing();
      const result: PicklistsState = picklistsReducer(state, action);

      expect(result.isGettingPricing).toBeTruthy();
    });
  });
});
