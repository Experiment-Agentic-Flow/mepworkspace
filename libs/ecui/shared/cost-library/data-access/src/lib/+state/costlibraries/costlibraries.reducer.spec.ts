import {
  CostLibrariesLoaded,
  CostLibraryCreated,
  CostLibraryCreateError,
  CostLibraryDeleted,
  ClearDeletedLibrary,
  CostLibraryUpdated,
  CostLibraryUpdateError,
  CostLibraryDeleteError,
  ClearCostLibraryError,
} from './costlibraries.actions';
import { CostLibrariesState, initialState, costLibrariesReducer } from './costlibraries.reducer';
import { CostLibrary } from './cost-library.interface';
import { LibraryDataDto } from '../../models/dto/costlibraries/librarydata';
import { CostLibrariesLoadError, LoadCostLibraries } from '../../..';

describe('costLibrariesReducer', () => {
  const getCostlibrariesId = (it) => it['id'];
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = '', IsOnline: boolean): CostLibrary => ({
      id,
      name: name || `name-${id}`,
      isOnline: false,
    });
  });

  describe('LoadCostLibraries', () => {
    it('should load costlibraries', () => {
      const action = new LoadCostLibraries();
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.loaded).toBe(false);
      expect(result.deleteError).toBeUndefined();
      expect(result.updateError).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.loadError).toBeUndefined();
    });
  });

  describe('CostLibrariesLoaded', () => {
    it('should return set the list of known Costlibraries', () => {
      const costlibrariess = [createCostlibraries('PRODUCT-AAA'), createCostlibraries('PRODUCT-zzz')];
      const action = new CostLibrariesLoaded(costlibrariess);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);
      const selId: string = getCostlibrariesId(result.costLibraryList[1]);

      expect(result.loaded).toBe(true);
      expect(result.costLibraryList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('CostLibraryCreated', () => {
    it('should create cost library', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryCreated(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.costLibraryList.length).toBe(1);
    });
  });

  describe('CostLibraryCreateError', () => {
    it('create cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryCreateError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.error).toBeTruthy();
    });
  });

  describe('CostLibraryDeleted', () => {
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
  });

  describe('ClearDeletedLibrary', () => {
    it('should clear the deleted library', () => {
      const action = new ClearDeletedLibrary();
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.deletedLibraryId).toBe(undefined);
    });
  });

  describe('CostLibraryDeleteError', () => {
    it('delete cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryDeleteError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.deleteError).toBeTruthy();
    });
  });

  describe('CostLibraryUpdated', () => {
    it('should update cost library', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryUpdated(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updated.length).toBe(1);
    });
  });

  describe('CostLibraryUpdateError', () => {
    it('update cost library error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibraryUpdateError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updateError).toBeTruthy();
    });
  });

  describe('CostLibrariesLoadError', () => {
    it('cost library load error', () => {
      const costlibrary = [createCostlibraries('PRODUCT-AAA')];
      const action = new CostLibrariesLoadError(costlibrary);
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.loadError).toBeDefined();
    });
  });

  describe('ClearCostLibraryError', () => {
    it('clear cost library error', () => {
      const action = new ClearCostLibraryError();
      const result: CostLibrariesState = costLibrariesReducer(initialState, action);

      expect(result.updateError).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.loadError).toBeUndefined();
      expect(result.deleteError).toBeUndefined();
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = costLibrariesReducer(undefined, action);

      expect(result).toBe(initialState);
    });
  });
});
