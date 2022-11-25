import { LabEqDbsState, initialLabEqDbState, reducer } from './labeqdb.reducer';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';

describe('LabEqDbs Reducer', () => {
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

    it('should set loadedLaborDatabases as false on LoadLabEqDbs', () => {
      const state = { loadedLaborDatabases: true };
      const action = LabEqActions.LoadLabEqDbs();
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedLaborDatabases).toBe(false);
    });

    it('should set error & clear existing(if any) on LabEqDbsLoadError', () => {
      const LabEqDbss = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-zzz')];
      const state = {
        laborDatabases: LabEqDbss,
        loadedLaborDatabases: true,
        errorOnLaborDatabases: undefined
      };

      const action = LabEqActions.LabEqDbsLoadError({ error: "load error" });
      const result: LabEqDbsState = reducer(<any>state, action);

      expect(result.loadedLaborDatabases).toBe(true);
      expect(result.laborDatabases.length).toBe(0);
      expect(result.errorOnLaborDatabases).toEqual("load error");
    });


    it('should return set the list of known LabEqDbs', () => {
      const LabEqDbss = [createLabEqDb('PRODUCT-AAA'), createLabEqDb('PRODUCT-zzz')];
      const action = LabEqActions.LabEqDbsLoaded({ payload: LabEqDbss });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.loadedLaborDatabases).toBe(true);
      expect(result.laborDatabases.length).toBe(2);
    });

    it('should create LabEqDb', () => {
      const LabEqDb = createLabEqDb('PRODUCT-AAA');
      const action = LabEqActions.LabEqDbCreated({ payload: LabEqDb });
      const result: LabEqDbsState = reducer(initialLabEqDbState, action);

      expect(result.laborDatabases.length).toBe(1);
      expect(result.createdDb.id).toBe(LabEqDb.id);
      expect(result.createdDbId).toBe(LabEqDb.id);
    });

    it('should delete LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA')];
      const state = { laborDatabases: LabEqDbs };
      const deleteId = LabEqDbs[0].id;
      const result: LabEqDbsState = reducer(<any>state, LabEqActions.LabEqDbDeleted({ id: deleteId }));
      expect(result.laborDatabases.length).toBe(0);
    });

    it('should update LabEqDb', () => {
      const LabEqDbs = [createLabEqDb('PRODUCT-AAA', 'PRODUCT-AAA')];
      const state = { laborDatabases: LabEqDbs };

      const LabEqDb = LabEqDbs[0];
      LabEqDb.name = 'PRODUCT-AA';

      const action = LabEqActions.LabEqDbUpdated({ payload: LabEqDb });
      const result: LabEqDbsState = reducer(<any>state, action);
      expect(result.laborDatabases[0].name).toBe('PRODUCT-AA')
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
