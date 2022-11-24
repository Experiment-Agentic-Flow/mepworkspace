import {
  LabEqDbsLoaded,
  LabEqDbUpdated,
  LabEqDbCreated,
  LabEqDbDuplicated,
  LabEqDbDeleted,
  LabEqDbHardDeleted,
  LabEqDbRestored,
  ClearRestoredLabEqDb,
  ClearDeletedLabEqDb,
  ClearLabEqDbUpdateError,
  ClearCreatedLabEqDb,
  ClearDuplicatedLabEqDb,
  ClearLabEqDb,
  LabEqDbUpdateError
} from './labeqdb.actions';
import { LabEqDbsState, initialLabEqDbState, reducer } from './labeqdb.reducer';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqDbs Reducer', () => {
  const getLabEqDbsId = it => it['id'];
  let createLabEqDb;

  beforeEach(() => {
    createLabEqDb = (
      id: string,
      name: string = '',
      type: LabEqType = LabEqType.Labor,
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqDbDto => ({
      id,
      name,
      type,
      isDeleted,
      lastModified
    });
  });

  describe('valid LabEqDbs actions ', () => {
    it('should return set the list of known LabEqDbs', () => {
      const LabEqDbss = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-zzz')];
      const action = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbss });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.loadedLaborDatabases).toBe(true);
      expect(result.laborDatabases.length).toBe(2);

      const loadActionn = new ClearLabEqDb();
      const loadResultt: LabEqDbsState = reducer(result, loadActionn);

      expect(loadResultt).toEqual(initialLabEqDbState);
    });

    it('should create LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = LabEqActions.LabEqDbCreated(LabEqDb);
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.created.id).toBe(LabEqDb.id);
      expect(result.createdId).toBe(LabEqDb.id);

      const loadActionn = new ClearCreatedLabEqDb();
      const loadResultt: LabEqDbsState = reducer(result, loadActionn);

      expect(loadResultt.created).toBeUndefined();
      expect(loadResultt.createdId).toBeUndefined();
    });

    it('should duplicate LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = new LabEqDbDuplicated(LabEqDb);
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.duplicatedId).toBe(LabEqDb.id);

      const loadActionn = new ClearDuplicatedLabEqDb();
      const loadResultt: LabEqDbsState = reducer(result, loadActionn);

      expect(loadResultt.duplicatedId).toBe(undefined);
    });

    it('should delete LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const loadAction = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbs });
      const loadResult: LabEqDbsState = reducer(initialLabEqDbState, loadAction);
      const deleteId: string = getLabEqDbsId(loadResult.laborDatabases[0]);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = LabEqActions.LabEqDbDeleted({ id: deleteId });
      const result: LabEqDbsState = reducer(loadResult, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.laborDatabases[0].isDeleted).toBeTruthy();

      const loadActionn = new ClearDeletedLabEqDb();
      const loadResultt: LabEqDbsState = reducer(result, loadActionn);

      expect(loadResultt.deletedLabEqDbId).toBeUndefined();
    });

    it('should update LabEqDb', () => {
      const LabEqDbs: LabEqDbDto[] = [createLabEqDb('PRODUCT-AAA', 'PRODUCT-AAA'), createLabEqDb('PRODUCT-ZZZ')];
      const loadAction = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbs });
      const loadResult: LabEqDbsState = reducer(initialLabEqDbState, loadAction);
      const LabEqDb = LabEqDbs[0];
      LabEqDb.name = 'PRODUCT-AA';
      const action = LabEqActions.LabEqDbUpdated({ payload: LabEqDb });
      const result: LabEqDbsState = reducer(loadResult, action);
      expect(result.laborDatabases[0].name).toBe('PRODUCT-AA')

      const LabEqDbEditErrorAction = LabEqActions.LabEqDbUpdateError({ payload: LabEqDb, error: { error: 'Updated Error' } as HttpErrorResponse });
      const LabEqDbEditErrorResult: LabEqDbsState = reducer(result, LabEqDbEditErrorAction);
      expect(LabEqDbEditErrorResult.updatedError).toEqual({ LabEqDb: LabEqDb, error: 'Updated Error' })


      const loadActionn = new ClearLabEqDbUpdateError();
      const loadResultt: LabEqDbsState = reducer(LabEqDbEditErrorResult, loadActionn);
      expect(loadResultt.updatedError).toBeUndefined();
    });

    it('should restore LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const loadAction = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbs });
      const loadResult: LabEqDbsState = reducer(initialLabEqDbState, loadAction);

      const deleteAction = LabEqActions.LabEqDbDeleted({ id: 'PRODUCT-AAA' });
      const deleteResult: LabEqDbsState = reducer(loadResult, deleteAction);
      expect(deleteResult.laborDatabases[0].isDeleted).toBeTruthy();

      const restoreId: string = getLabEqDbsId(loadResult.laborDatabases[0]);
      expect(restoreId).toBe('PRODUCT-AAA');
      const action = new LabEqDbRestored(loadResult.laborDatabases[0]);
      const result: LabEqDbsState = reducer(deleteResult, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.laborDatabases[0].isDeleted).toBeFalsy();

      const loadActionn = new ClearRestoredLabEqDb();
      const loadResultt: LabEqDbsState = reducer(result, loadActionn);

      expect(loadResultt.restoredLabEqDbId).toBe(undefined);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = reducer(undefined, action);

      expect(result).toBe(initialLabEqDbState);
    });
  });
});
