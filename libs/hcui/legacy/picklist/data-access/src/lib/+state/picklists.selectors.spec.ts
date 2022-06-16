import { picklistsQuery } from './picklists.selectors';

describe('Picklists Selectors', () => {
  describe('getPicklistCreating', () => {
    it('should return picklist creating flag', () => {
      const storeState = {
        picklists: {
          creating: true,
        },
      };
      const result = picklistsQuery.getPicklistCreating(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getAllPicklists', () => {
    it('should return all picklists when loaded', () => {
      const storeState = {
        picklists: {
          loaded: true,
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
        },
      };
      const result = picklistsQuery.getAllPicklists(storeState);
      expect(result).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });

    it('should return empty picklists when not loaded', () => {
      const storeState = {
        picklists: {
          loaded: false,
        },
      };
      const result = picklistsQuery.getAllPicklists(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getAllPicklistsForTenant ', () => {
    it('should return all picklists for tenant when loaded', () => {
      const storeState = {
        picklists: {
          loadedPicklistForTenant: true,
          listPicklistForTenant: [<any>{ id: '1' }, <any>{ id: '2' }],
        },
      };
      const result = picklistsQuery.getAllPicklistsForTenant(storeState);
      expect(result).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });

    it('should return empty picklists for tenant when not loaded', () => {
      const storeState = {
        picklists: {
          loadedPicklistForTenant: false,
        },
      };
      const result = picklistsQuery.getAllPicklistsForTenant(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getError', () => {
    it('should return error when picklist operation has an error', () => {
      const storeState = {
        picklists: {
          error: 'Error 1',
        },
      };
      const result = picklistsQuery.getError(storeState);
      expect(result).toEqual('Error 1');
    });
  });

  describe('getloadedPicklistParts', () => {
    it('should return picklist parts loaded flag', () => {
      const storeState = {
        picklists: {
          loadedTakeoffParts: true,
        },
      };
      const result = picklistsQuery.getloadedPicklistParts(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getAllPicklistParts', () => {
    it('should return all picklist parts', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
        },
      };
      const result = picklistsQuery.getAllPicklistParts(storeState);
      expect(result).toEqual([<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }]);
    });
  });

  describe('getAllFlatSystems', () => {
    it('should return all flat system when loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: true,
          listFlatSystems: [<any>{ id: '1' }, <any>{ id: '2' }],
        },
      };
      const result = picklistsQuery.getAllFlatSystems(storeState);
      expect(result).toEqual([<any>{ id: '1' }, <any>{ id: '2' }]);
    });

    it('should return empty flat system when not loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: false,
        },
      };
      const result = picklistsQuery.getAllFlatSystems(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getTakeoffPicklist', () => {
    it('should return selected takeoff picklist from list by takeoff picklist id', () => {
      const storeState = {
        picklists: {
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
          takeoffPicklistId: '1',
          loaded: true,
        },
      };
      const result = picklistsQuery.getTakeoffPicklist(storeState);
      expect(result).toEqual(<any>{ id: '1' });
    });

    it('should return undefined when selected picklist id not found in list', () => {
      const storeState = {
        picklists: {
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
          takeoffPicklistId: '3',
          loaded: true,
        },
      };
      const result = picklistsQuery.getTakeoffPicklist(storeState);
      expect(result).toBeUndefined();
    });
  });

  describe('getAllItemSizes', () => {
    it('should return all item sizes', () => {
      const storeState = {
        picklists: {
          selectedItemSizes: ['1/2', '1/3'],
        },
      };
      const result = picklistsQuery.getAllItemSizes(storeState);
      expect(result).toEqual(['1/2', '1/3']);
    });
  });

  describe('getSelectedTakeoffItem', () => {
    //Added UT cover the cases. this needs change
    it('should return undefined when list of takeoff item undefined', () => {
      const storeState = {
        picklists: {},
      };
      const result = picklistsQuery.getSelectedTakeoffItem(storeState);
      expect(result).toBeUndefined();
    });

    //Added UT cover the cases. this needs change
    it('should return undefined when list of takeoff item empty', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [],
        },
      };
      const result = picklistsQuery.getSelectedTakeoffItem(storeState);
      expect(result).toBeUndefined();
    });

    it('should return selected takeoff item', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
          selectedTakeoffItemId: '1',
        },
      };
      const result = picklistsQuery.getSelectedTakeoffItem(storeState);
      expect(result).toEqual(<any>{ fittingEntryId: '1' });
    });

    it('should return null selected takeoff item id not in the list', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
          selectedTakeoffItemId: '3',
        },
      };
      const result = picklistsQuery.getSelectedTakeoffItem(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getAutoAssignedSize', () => {
    it('should return no size found when empty size list', () => {
      const storeState = {
        picklists: {
          selectedItemSizes: [],
        },
      };
      const result = picklistsQuery.getAutoAssignedSize(storeState);
      expect(result).toEqual('sizeNotFound');
    });

    it('should assign the selected size from the list', () => {
      const storeState = {
        picklists: {
          selectedItemSizes: ['1/2', '1/3'],
          selectedItemSize: '1/2',
        },
      };
      const result = picklistsQuery.getAutoAssignedSize(storeState);
      expect(result).toEqual('1/2');
    });

    it('should assign first value when only one size in the array', () => {
      const storeState = {
        picklists: {
          selectedItemSizes: ['1/3'],
          selectedItemSize: '1/2',
        },
      };
      const result = picklistsQuery.getAutoAssignedSize(storeState);
      expect(result).toEqual('1/3');
    });

    it('should return no size found when selected size not found in the list', () => {
      const storeState = {
        picklists: {
          selectedItemSizes: ['1/2', '1/3'],
          selectedItemSize: '1/4',
        },
      };
      const result = picklistsQuery.getAutoAssignedSize(storeState);
      expect(result).toEqual('sizeNotFound');
    });
  });

  describe('getTakeoffItemPricing', () => {
    it('should return takeoff item price details', () => {
      const storeState = {
        picklists: {
          takeoffItemPricing: <any>{ fittingId: '1' },
        },
      };
      const result = picklistsQuery.getTakeoffItemPricing(storeState);
      expect(result).toEqual(<any>{ fittingId: '1' });
    });
  });

  describe('getSelectedPicklists', () => {
    it('should return selected picklist', () => {
      const storeState = {
        picklists: {
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
          selectedId: '2',
          loaded: true,
        },
      };
      const result = picklistsQuery.getSelectedPicklists(storeState);
      expect(result).toEqual(<any>{ id: '2' });
    });
  });

  describe('getSelectedPicklists', () => {
    it('should return selected picklist', () => {
      const storeState = {
        picklists: {
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
          selectedId: '2',
          loaded: true,
        },
      };
      const result = picklistsQuery.getSelectedPicklists(storeState);
      expect(result).toEqual(<any>{ id: '2' });
    });

    it('should not return any result when selected picklist id not found in the list', () => {
      const storeState = {
        picklists: {
          list: [<any>{ id: '1' }, <any>{ id: '2' }],
          selectedId: '3',
          loaded: true,
        },
      };
      const result = picklistsQuery.getSelectedPicklists(storeState);
      expect(result).toBeUndefined();
    });
  });

  describe('getJobItemPicklists', () => {
    it('should return job item picklists when loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: true,
          listFlatSystems: [<any>{ id: '1', jobItem: true }, <any>{ id: '2', jobItem: false }],
        },
      };
      const result = picklistsQuery.getJobItemPicklists(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('1');
    });

    it('should return empty when not loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: false,
        },
      };
      const result = picklistsQuery.getJobItemPicklists(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getNonJobItemPicklists', () => {
    it('should return non job item picklists when loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: true,
          listFlatSystems: [<any>{ id: '1', jobItem: true }, <any>{ id: '2', jobItem: false }],
        },
      };
      const result = picklistsQuery.getNonJobItemPicklists(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('2');
    });

    it('should return empty when not loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: false,
        },
      };
      const result = picklistsQuery.getNonJobItemPicklists(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getAllJobItemPicklists', () => {
    it('should return all job and non job item picklists when loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: true,
          listFlatSystems: [<any>{ id: '1', jobItem: true }, <any>{ id: '2', jobItem: false }],
        },
      };
      const result = picklistsQuery.getAllJobItemPicklists(storeState);
      expect(result.length).toEqual(2);
      expect(result).toEqual([<any>{ id: '1', jobItem: true }, <any>{ id: '2', jobItem: false }]);
    });

    it('should return empty when not loaded', () => {
      const storeState = {
        picklists: {
          loadedFlatSystems: false,
        },
      };
      const result = picklistsQuery.getAllJobItemPicklists(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getCustomItemAvailable', () => {
    it('should return available custom item from list of takeoff parts', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
          customItemId: '1',
        },
      };
      const result = picklistsQuery.getCustomItemAvailable(storeState);
      expect(result).toEqual(<any>{ fittingEntryId: '1' });
    });

    it('should not return any result when no takeoff parts', () => {
      const storeState = {
        picklists: {
          customItemId: '1',
        },
      };
      const result = picklistsQuery.getCustomItemAvailable(storeState);
      expect(result).toBeUndefined();
    });

    it('should not return any result when no custom item id', () => {
      const storeState = {
        picklists: {
          listTakeoffParts: [<any>{ fittingEntryId: '1' }, <any>{ fittingEntryId: '2' }],
        },
      };
      const result = picklistsQuery.getCustomItemAvailable(storeState);
      expect(result).toBeUndefined();
    });
  });

  describe('getIsCreatingJobItem', () => {
    it('should return creation of job item flag status', () => {
      const storeState = {
        picklists: {
          isCreatingJobItem: true,
        },
      };
      const result = picklistsQuery.getIsCreatingJobItem(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getIsGettingPricing', () => {
    it('should return getting price detail flag status', () => {
      const storeState = {
        picklists: {
          isGettingPricing: true,
        },
      };
      const result = picklistsQuery.getIsGettingPricing(storeState);
      expect(result).toEqual(true);
    });
  });
});
