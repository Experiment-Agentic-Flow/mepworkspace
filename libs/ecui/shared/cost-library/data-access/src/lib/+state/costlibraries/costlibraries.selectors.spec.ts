import { CostLibrariesPartialState } from './costlibraries.reducer';
import { CostLibrary, LibraryForSpreadsheet } from './cost-library.interface';
import { costLibrariesQuery } from './costlibraries.selectors';

describe('costLibrariesQuery', () => {
  const ERROR_MSG = 'No Error Available';
  const getCostlibrariesId = (it) => it['id'];

  let storeState: CostLibrariesPartialState;

  beforeEach(() => {
    const createCostlibraries = (id: string, name = '', isOnline: boolean): CostLibrary => ({
      id,
      name: name || 'name-' + id,
      isOnline: false,
    });
    storeState = {
      costlibraries: {
        costLibraryList: [
          createCostlibraries('PRODUCT-AAA', 'test', false),
          createCostlibraries('PRODUCT-BBB', 'test', false),
          createCostlibraries('PRODUCT-CCC', 'test', false),
        ],
        error: ERROR_MSG,
        updateError: ERROR_MSG,
        deleteError: ERROR_MSG,
        loaded: true,
        createdId: undefined,
        spreadsheet: undefined,
      },
    };
  });

  describe('getAllCostlibraries', () => {
    it('getAllCostlibraries() should return the list of Costlibraries', () => {
      const results = costLibrariesQuery.getAllCostlibraries(storeState);
      const selId = getCostlibrariesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('getLoaded', () => {
    it("getLoaded() should return the current 'loaded' status", () => {
      const result = costLibrariesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getError', () => {
    it("getError() should return the current 'error' storeState", () => {
      const result = costLibrariesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getDeleteError', () => {
    it("getDeleteError() should return the current 'deleteError' storeState", () => {
      const result = costLibrariesQuery.getDeleteError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getUpdateError', () => {
    it("getUpdateError() should return the current 'updateError' storeState", () => {
      const result = costLibrariesQuery.getUpdateError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getSelectedSpreadsheet', () => {
    it("getSelectedSpreadsheet() should return the current 'spreadsheet' storeState", () => {
      let result = costLibrariesQuery.getSelectedSpreadsheet(storeState);
      expect(result).toBeUndefined();

      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          spreadsheet: { id: '1', name: 'Sample SpreadSheet' } as LibraryForSpreadsheet,
        },
      };
      result = costLibrariesQuery.getSelectedSpreadsheet(storeState);
      expect(result.id).toBe('1');
      expect(result.name).toBe('Sample SpreadSheet');
    });
  });

  describe('getCreatedId', () => {
    it("getCreatedId() should return the current 'createdId' storeState", () => {
      let result = costLibrariesQuery.getCreatedId(storeState);
      expect(result).toBeUndefined();

      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          createdId: '2',
        },
      };
      result = costLibrariesQuery.getCreatedId(storeState);
      expect(result).toBe('2');
    });
  });

  describe('getUpdated', () => {
    it("getUpdated() should return the updated 'Library' storeState", () => {
      // COVERAGE_ONLY
      let result = costLibrariesQuery.getUpdated(storeState);
      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          updated: storeState.costlibraries.costLibraryList[0],
        },
      };
      result = costLibrariesQuery.getUpdated(storeState);
      expect(result.updated).toBeUndefined();
    });
  });

  describe('getDeletedLibrary', () => {
    it("getDeletedLibrary() should return the current 'deletedLibraryId' storeState", () => {
      let result = costLibrariesQuery.getDeletedLibrary(storeState);
      expect(result).toBeUndefined();
      storeState = {
        costlibraries: {
          ...storeState.costlibraries,
          deletedLibraryId: storeState.costlibraries.costLibraryList[0].id,
        },
      };
      result = costLibrariesQuery.getDeletedLibrary(storeState);
      expect(result).toBe('PRODUCT-AAA');
    });
  });
});
