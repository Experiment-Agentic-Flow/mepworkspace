import {
  CostLibrariesLoaded,
  CostLibraryCreated,
  CostLibraryCreateError,
  GotLibraryForSpreadsheet,
  CostLibraryDeleted,
  UpdateCostLibrary,
  ClearDeletedLibrary,
  CostLibraryUpdated,
  CostLibraryUpdateError,
  CostLibraryDeleteError,
  ClearCostLibraryError,
} from './costlibraries.actions';
import { CostLibrariesState, CostLibrary, initialState, costLibrariesReducer } from './costlibraries.reducer';
import { LibraryDataDto } from '../../models/dto/costlibraries/librarydata';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibrariesLoadError, LoadCostLibraries } from '../../..';
describe('Costlibraries Reducer', () => {
  const getCostlibrariesId = (it) => it['id'];
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = '', IsOnline: boolean): CostLibrary => ({
      id,
      name: name || `name-${id}`,
      isOnline: false,
    });
  });

  describe('valid Costlibraries actions ', () => {
    it('should load costlibraries', () => {
      const action = new LoadCostLibraries();
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.loaded).toBe(false);
      expect(result.deleteError).toBeUndefined();
      expect(result.updateError).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.loadError).toBeUndefined();
    });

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
      libraryData.id = '54321';
      libraryData.name = 'Simple Lib';

      const action = new GotLibraryForSpreadsheet(libraryData);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.spreadsheet).toBeDefined();
    });

    it('should delete cost library', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA'), createCostlibraries('PRODUCT-BBB')];
      const loadAction = new CostLibrariesLoaded(costlibrariess);
      const loadResult: CostLibrariesState = costLibrariesReducer(initialState, loadAction);
      const deleteId: string = getCostlibrariesId(loadResult.costLibraryList[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.costLibraryList.length).toBe(2);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new CostLibraryDeleted(deleteId);
      const result: CostLibrariesState = costLibrariesReducer(loadResult, action);

      expect(result.costLibraryList.length).toBe(1);
    });

    it('delete cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryDeleteError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.deleteError).toBeTruthy();
    });

    it('should update cost library', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryUpdated(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updated.length).toBe(1);
    });

    it('update cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryUpdateError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updateError).toBeTruthy();
    });

    it('cost library load error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibrariesLoadError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.loadError).toBeDefined();
    });

    it('clear cost library error', () => {
      const action = new ClearCostLibraryError();
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updateError).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.loadError).toBeUndefined();
      expect(result.deleteError).toBeUndefined();
    });
  });
  it('should clear the deleted library', () => {
    const action = new ClearDeletedLibrary();
    const result: CostLibrariesState = costLibrariesReducer(initialState, action);

    expect(result.deletedLibraryId).toBe(undefined);
  });
  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costLibrariesReducer(undefined, action);

      expect(result).toBe(initialState);
    });
  });
});
