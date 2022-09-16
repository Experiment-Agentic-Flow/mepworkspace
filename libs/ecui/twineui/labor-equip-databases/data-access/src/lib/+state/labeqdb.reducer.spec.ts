import {
  LabEqDbsLoaded,
  LabEqDbEdited,
  LabEqDbCreated,
  LabEqDbDuplicated,
  LabEqDbDeleted,
  LabEqDbHardDeleted,
  LabEqDbRestored,
  ClearRestoredLabEqDb,
  ClearDeletedLabEqDb,
  ClearLabEqDbEditError,
  ClearCreatedLabEqDb,
  ClearDuplicatedLabEqDb,
  ClearLabEqDb,
  LabEqDbEditError
} from './labeqdb.actions';
import { LabEqDbsState, initialLabEqDbState, LabEqDbsReducer } from './labeqdb.reducer';
import { LabEqDbDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';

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
      const action = new LabEqDbsLoaded(LabEqDbss);
      const result: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);

      const loadActionn = new ClearLabEqDb();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(result, loadActionn);

      expect(loadResultt).toEqual(initialLabEqDbState);
    });

    it('should create LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = new LabEqDbCreated(LabEqDb);
      const result: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, action);

      expect(result.list.length).toBe(1);
      expect(result.created.id).toBe(LabEqDb.id);
      expect(result.createdId).toBe(LabEqDb.id);

      const loadActionn = new ClearCreatedLabEqDb();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(result, loadActionn);

      expect(loadResultt.created).toBeUndefined();
      expect(loadResultt.createdId).toBeUndefined();
    });

    it('should duplicate LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = new LabEqDbDuplicated(LabEqDb);
      const result: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, action);

      expect(result.list.length).toBe(1);
      expect(result.duplicatedId).toBe(LabEqDb.id);

      const loadActionn = new ClearDuplicatedLabEqDb();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(result, loadActionn);

      expect(loadResultt.duplicatedId).toBe(undefined);
    });

    it('should delete LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const loadAction = new LabEqDbsLoaded(LabEqDbs);
      const loadResult: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, loadAction);
      const deleteId: string = getLabEqDbsId(loadResult.list[0]);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new LabEqDbDeleted(deleteId);
      const result: LabEqDbsState = LabEqDbsReducer(loadResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeTruthy();

      const loadActionn = new ClearDeletedLabEqDb();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(result, loadActionn);

      expect(loadResultt.deletedLabEqDbId).toBeUndefined();
    });

    it('should update LabEqDb', () => {
      const LabEqDbs: LabEqDbDto[] = [createLabEqDb('PRODUCT-AAA', 'PRODUCT-AAA'), createLabEqDb('PRODUCT-ZZZ')];
      const loadAction = new LabEqDbsLoaded(LabEqDbs);
      const loadResult: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, loadAction);
      const LabEqDb = LabEqDbs[0];
      LabEqDb.name = 'PRODUCT-AA';
      const action = new LabEqDbEdited(LabEqDb);
      const result: LabEqDbsState = LabEqDbsReducer(loadResult, action);
      expect(result.list[0].name).toBe('PRODUCT-AA')

      const LabEqDbEditErrorAction = new LabEqDbEditError({ id: LabEqDb.id, error: { error: 'Updated Error' } as HttpErrorResponse });
      const LabEqDbEditErrorResult: LabEqDbsState = LabEqDbsReducer(result, LabEqDbEditErrorAction);
      expect(LabEqDbEditErrorResult.updatedError).toEqual({ LabEqDb: LabEqDb, error: 'Updated Error' })


      const loadActionn = new ClearLabEqDbEditError();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(LabEqDbEditErrorResult, loadActionn);
      expect(loadResultt.updatedError).toBeUndefined();
    });

    it('should restore LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const loadAction = new LabEqDbsLoaded(LabEqDbs);
      const loadResult: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, loadAction);

      const deleteAction = new LabEqDbDeleted('PRODUCT-AAA');
      const deleteResult: LabEqDbsState = LabEqDbsReducer(loadResult, deleteAction);
      expect(deleteResult.list[0].isDeleted).toBeTruthy();

      const restoreId: string = getLabEqDbsId(loadResult.list[0]);
      expect(restoreId).toBe('PRODUCT-AAA');
      const action = new LabEqDbRestored(loadResult.list[0]);
      const result: LabEqDbsState = LabEqDbsReducer(deleteResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeFalsy();

      const loadActionn = new ClearRestoredLabEqDb();
      const loadResultt: LabEqDbsState = LabEqDbsReducer(result, loadActionn);

      expect(loadResultt.restoredLabEqDbId).toBe(undefined);
    });

    it('should do harddelete', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-BBB')];
      const loadAction = new LabEqDbsLoaded(LabEqDbs);
      const loadResult: LabEqDbsState = LabEqDbsReducer(initialLabEqDbState, loadAction);
      const deleteId: string = getLabEqDbsId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(2);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new LabEqDbHardDeleted(deleteId);
      const result: LabEqDbsState = LabEqDbsReducer(loadResult, action);

      expect(result.list.length).toBe(1);

      const actionn = new LabEqDbHardDeleted(deleteId);
      const resultt: LabEqDbsState = LabEqDbsReducer(result, actionn);

      expect(resultt.list.length).toBe(1);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = LabEqDbsReducer(undefined, action);

      expect(result).toBe(initialLabEqDbState);
    });
  });
});
