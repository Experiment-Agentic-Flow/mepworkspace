import { CostLibrary, CostLibrariesPartialState, LibraryForSpreadsheet } from './costlibraries.reducer';
import { costLibrariesQuery } from './costlibraries.selectors';

describe('Costlibraries Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCostlibrariesId = it => it['id'];

  let storeState: CostLibrariesPartialState;

  beforeEach(() => {
    const createCostlibraries = (id: string, name = '', isOnline: boolean): CostLibrary => ({
      id,
      name: name || `name-${id}`,
      isOnline: false
    });
    storeState = {
      costlibraries: {
        costLibraryList: [
          createCostlibraries('PRODUCT-AAA', 'test', false),
          createCostlibraries('PRODUCT-BBB', 'test', false),
          createCostlibraries('PRODUCT-CCC', 'test', false)
        ],
        error: ERROR_MSG,
        loaded: true,
        createdId: undefined,
        spreadsheet: undefined
      }
    };
  });

  describe('Costlibraries Selectors', () => {
    it('getAllCostlibraries() should return the list of Costlibraries', () => {
      const results = costLibrariesQuery.getAllCostlibraries(storeState);
      const selId = getCostlibrariesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costLibrariesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = costLibrariesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getSelectedSpreadsheet() should return the current 'spreadsheet' storeState", () => {
      let result = costLibrariesQuery.getSelectedSpreadsheet(storeState);
      expect(result).toBeUndefined();

      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          spreadsheet: ({ id: '1', name: 'Sample SpreadSheet' } as LibraryForSpreadsheet)
        }
      }
      result = costLibrariesQuery.getSelectedSpreadsheet(storeState);
      expect(result.id).toBe('1');
      expect(result.name).toBe('Sample SpreadSheet');
    });

    it("getCreatedId() should return the current 'createdId' storeState", () => {
      let result = costLibrariesQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();

      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          createdId: '2'
        }
      }
      result = costLibrariesQuery.getCreatedId(storeState);
      expect(result).toBe('2');
    });
  });
});
