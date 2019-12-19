import { PicklistsState, SystemSetupViewModel } from './picklists.reducer';
import { picklistsQuery } from './picklists.selectors';

describe('Picklists Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPicklistsId = it => it['id'];
  let createPicklists;
  let storeState;

  beforeEach(() => {
    createPicklists = (id: string, name = ''): SystemSetupViewModel => ({
      id: id,
      context: null,
      estimateId: null,
      name: name,
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: [],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: null
    });


    storeState = {
      picklists: {
        list: [createPicklists('PRODUCT-AAA'), createPicklists('PRODUCT-BBB'), createPicklists('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Picklists Selectors', () => {
    it('getAllPicklists() should return the list of Picklists', () => {
      const results = picklistsQuery.getAllPicklists(storeState);
      const selId = getPicklistsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedPicklists() should return the selected Entity', () => {
      const result = picklistsQuery.getSelectedPicklists(storeState);
      const selId = getPicklistsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = picklistsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = picklistsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
