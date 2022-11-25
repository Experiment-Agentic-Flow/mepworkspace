import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';

import { LabEqDbsEffects } from './labeqdb.effects';
import {
  LoadLabEqDbs,
  LabEqDbsLoaded,
  LabEqDbsLoadError,
  CreateLabEqDb,
  LabEqDbCreated,
  DuplicateLabEqDb,
  LabEqDbDuplicated,
  LabEqDbDuplicateError,
  LabEqDbHardDelete,
  LabEqDbHardDeleted,
  LabEqDbHardDeleteError,
  LabEqDbUpdate,
  LabEqDbUpdated,
  LabEqDbUpdateError,
  LabEqDbDelete,
  LabEqDbDeleted,
  LabEqDbDeleteError,
  RestoreLabEqDb,
  LabEqDbRestored,
  LabEqDbRestoreError,
} from './labeqdb.actions';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { hot, cold } from 'jasmine-marbles';
import * as LabEqActions from './labeqdb.actions';
import { DatabaseService } from '../services/databases.service';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe(LabEqDbsEffects.name, () => {
  let actions: Observable<any>;
  let effects: LabEqDbsEffects;

  beforeEach(() => {

    const databaseServiceStub: DatabaseService = <any>{
      getRateTableDbs() {},
      createRateTableDb() {},
      updateRateTableDb() {},
      deleteRateTableDb() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqDbsEffects,
        provideMockActions(() => actions),
        { provide: DatabaseService, useFactory: () => databaseServiceStub },
      ],
    });
    effects = TestBed.inject(LabEqDbsEffects);
  });

  describe('loadLabEqDbs$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'getRateTableDbs').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbsLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving labeqdb', () => {
      const serviceStub = TestBed.inject(DatabaseService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getRateTableDbs').and.returnValue(response as any);

      actions = hot('-a-|', { a: LabEqActions.LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a', { a: LabEqActions.LabEqDbsLoadError({ error: 'Expected error' }) }));
    });
  });

  describe('createLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'createRateTableDb').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      expect(effects.createLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbCreated({ payload: LabEqDb }) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'createRateTableDb').and.returnValue(response as any);

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      expect(effects.createLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbsLoadError({ error: 'Error' }) }));
    });
  });

  describe('updateLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'updateRateTableDb').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb, patch }) });
      expect(effects.updateLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbUpdated({ payload: LabEqDb }) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' } as HttpErrorResponse);
      spyOn(serviceStub, 'updateRateTableDb').and.returnValue(response as any);

      actions = hot('-a-|', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb, patch }) });
      expect(effects.updateLabEqDb$).toBeObservable(
        hot('-a-|', { a: LabEqActions.LabEqDbUpdateError({ payload: undefined, error: { error: 'Error' } as HttpErrorResponse }) })
      );
    });
  });

  describe('deleteLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'deleteRateTableDb').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: LabEqActions.LabEqDbDelete({ id }) });
      expect(effects.deleteLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbDeleted({ id }) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'deleteRateTableDb').and.returnValue(response as any);

      actions = hot('-a-|', { a: LabEqActions.LabEqDbDelete({ id }) });
      expect(effects.deleteLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbDeleteError({ error: 'Error' }) }));
    });
  });
});
