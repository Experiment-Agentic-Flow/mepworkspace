import { CostLibrariesLoaded, CostLibraryCreated, CostLibraryCreateError, GotLibraryForSpreadsheet, CostLibraryDeleted, UpdateCostLibrary } from './costlibraries.actions';
import { CostLibrariesState, CostLibrary, initialState, costLibrariesReducer } from './costlibraries.reducer';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';
import { JsonPatch } from '../../CrudService';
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

    it('should create cost library', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryCreated(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.costLibraryList.length).toBe(1);
    });

    it('create cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryCreateError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.error).toBeTruthy();
    });

    it('should get library for spreadsheet', () => {
      const libraryData = new LibraryDataDto();
      libraryData.id = "54321";
      libraryData.name = "Simple Lib";

      const action = new GotLibraryForSpreadsheet(libraryData);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.spreadsheet).toBeDefined();
    });

    it('should delete cost library', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA')];
      const loadAction = new CostLibrariesLoaded(costlibrariess);
      const loadResult: CostLibrariesState = costLibrariesReducer(initialState, loadAction);
      const deleteId: string = getCostlibrariesId(loadResult.costLibraryList[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.costLibraryList.length).toBe(1);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostLibraryDeleted(deleteId);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.costLibraryList.length).toBe(0);

    });

    it('should update cost library', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA')];
      const loadAction = new CostLibrariesLoaded(costlibrariess);
      const loadResult: CostLibrariesState = costLibrariesReducer(initialState, loadAction);
      const updateId: string = getCostlibrariesId(loadResult.costLibraryList[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.costLibraryList.length).toBe(1);
      expect(updateId).toBe('PRODUCT-AAA');

      const patch = new JsonPatch();
      patch.replace('/name', 'update-name')
      const action = new UpdateCostLibrary(updateId, patch);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      // TODO: Assertion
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
