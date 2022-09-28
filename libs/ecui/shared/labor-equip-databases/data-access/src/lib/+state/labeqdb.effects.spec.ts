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
  LabEqDbEdit,
  LabEqDbEdited,
  LabEqDbEditError,
  LabEqDbDelete,
  LabEqDbDeleted,
  LabEqDbDeleteError,
  RestoreLabEqDb,
  LabEqDbRestored,
  LabEqDbRestoreError,
} from './labeqdb.actions';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { LabEqDbService, LabEqDbDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbsState } from './labeqdb.reducer';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { hot, cold } from 'jasmine-marbles';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe(LabEqDbsEffects.name, () => {
  let actions: Observable<any>;
  let effects: LabEqDbsEffects;

  beforeEach(() => {
    const serviceStub: LabEqDbService = <any>{
      getAllLabEqDbs() { return of([]);},
      add() { return of(); },
      update() { return of(); },
      delete() { return of(); },
      restore() { return of(); },
      hardDeleteLabEqDb() { return of(); },
      duplicateLabEqDb() { return of(); },
    };
    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqDbsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: LabEqDbService, useFactory: () => serviceStub },
      ],
    });
    effects = TestBed.inject(LabEqDbsEffects);
  });

  describe('loadLabEqDbs$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      spyOn(serviceStub, 'getAllLabEqDbs').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a-|', { a: new LabEqDbsLoaded([]) }));
    });

    it('should emit an error action when there has been error retrieving labeqdb', () => {
      const serviceStub = TestBed.inject(LabEqDbService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getAllLabEqDbs').and.returnValue(response as any);

      actions = hot('-a', { a: new LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a', { a: new LabEqDbsLoadError('Expected error') }));
    });
  });

  describe('createLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'add').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: new CreateLabEqDb(LabEqDb) });
      expect(effects.createLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbCreated(LabEqDb) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'add').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CreateLabEqDb(LabEqDb) });
      expect(effects.createLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbsLoadError('Error') }));
    });
  });

  describe('editLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'update').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: new LabEqDbEdit(LabEqDb, patch) });
      expect(effects.editLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbEdited(LabEqDb) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' } as HttpErrorResponse);
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqDbEdit(LabEqDb, patch) });
      expect(effects.editLabEqDb$).toBeObservable(
        hot('-a-|', { a: new LabEqDbEditError({ id: undefined, error: { error: 'Error' } as HttpErrorResponse }) })
      );
    });
  });

  describe('deleteLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: new LabEqDbDelete(id) });
      expect(effects.deleteLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqDbDelete(id) });
      expect(effects.deleteLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbDeleteError('Error') }));
    });
  });

  describe('hardDeleteLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      const LabEqDb = new LabEqDbDto();
      LabEqDb.id = 'Product-AAA';
      spyOn(serviceStub, 'hardDeleteLabEqDb').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: new LabEqDbHardDelete(id) });
      expect(effects.hardDeleteLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbHardDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'hardDeleteLabEqDb').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqDbHardDelete(id) });
      expect(effects.hardDeleteLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbHardDeleteError('Error') }));
    });
  });

  describe('restoreLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'restore').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: new RestoreLabEqDb(id) });
      expect(effects.restoreLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbRestored(LabEqDb) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'restore').and.returnValue(response as any);

      actions = hot('-a-|', { a: new RestoreLabEqDb(id) });
      expect(effects.restoreLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbRestoreError('Error') }));
    });
  });

  describe('duplicateLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'duplicateLabEqDb').and.returnValue(of(LabEqDb) as any);

      actions = hot('-a-|', { a: new DuplicateLabEqDb('1') });
      expect(effects.duplicateLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbDuplicated(LabEqDb) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqDbService);
      const LabEqDb = new LabEqDbDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'duplicateLabEqDb').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DuplicateLabEqDb('1') });
      expect(effects.duplicateLabEqDb$).toBeObservable(hot('-a-|', { a: new LabEqDbDuplicateError('Error') }));
    });
  });
});
