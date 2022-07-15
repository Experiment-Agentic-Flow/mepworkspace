import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';

import { CosttypesEffects } from './costtypes.effects';
import {
  LoadCosttypes,
  CosttypesLoaded,
  CosttypesLoadError,
  CreateCostType,
  CostTypeCreated,
  DuplicateCostType,
  CostTypeDuplicated,
  CostTypeDuplicateError,
  CostTypeHardDelete,
  CostTypeHardDeleted,
  CostTypeHardDeleteError,
  CostTypeEdit,
  CostTypeEdited,
  CostTypeEditError,
  CostTypeDelete,
  CostTypeDeleted,
  CostTypeDeleteError,
  RestoreCostType,
  CostTypeRestored,
  CostTypeRestoreError
} from './costtypes.actions';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { CosttypeService, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CosttypesState } from './costtypes.reducer';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe(CosttypesEffects.name, () => {
  let actions: Observable<any>;
  let effects: CosttypesEffects;

  beforeEach(() => {
    const serviceStub: CosttypeService = <any>{
      getAllCostTypes() {},
      add() {},
      update() {},
      delete() {},
      restore() {},
      hardDeleteCostType() {},
      duplicateCostType() {}
    };
    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CosttypesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: CosttypeService, useFactory: () => serviceStub }
      ]
    });
    effects = TestBed.inject(CosttypesEffects);
  });

  describe('loadCosttypes$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      spyOn(serviceStub, 'getAllCostTypes').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadCosttypes() });
      expect(effects.loadCosttypes$).toBeObservable(hot('-a-|', { a: new CosttypesLoaded([]) }));
    });

    it('should emit an error action when there has been error retrieving cost types', () => {
      const serviceStub = TestBed.inject(CosttypeService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getAllCostTypes').and.returnValue(response as any);

      actions = hot('-a', { a: new LoadCosttypes() });
      expect(effects.loadCosttypes$).toBeObservable(hot('-a', { a: new CosttypesLoadError('Expected error') }));
    });
  });

  describe('createCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      spyOn(serviceStub, 'add').and.returnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CreateCostType(costtype) });
      expect(effects.createCostType$).toBeObservable(hot('-a-|', { a: new CostTypeCreated(costtype) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'add').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CreateCostType(costtype) });
      expect(effects.createCostType$).toBeObservable(
        hot('-a-|', { a: new CosttypesLoadError('Error') })
      );
    });
  });

  describe('editCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'update').and.returnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CostTypeEdit(costtype, patch) });
      expect(effects.editCostType$).toBeObservable(hot('-a-|', { a: new CostTypeEdited(costtype) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' } as HttpErrorResponse);
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeEdit(costtype,patch) });
      expect(effects.editCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeEditError({ id: undefined, error: {error: 'Error'} as HttpErrorResponse }) })
      );
    });
  });

  describe('deleteCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: new CostTypeDelete(id) });
      expect(effects.deleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error' );
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeDelete(id) });
      expect(effects.deleteCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeDeleteError(  'Error') })
      );
    });
  });

  describe('hardDeleteCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const costtype = new CostTypeDto();
      costtype.id = 'Product-AAA';
      spyOn(serviceStub, 'hardDeleteCostType').and.returnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CostTypeHardDelete(id) });
      expect(effects.hardDeleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeHardDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error' );
      spyOn(serviceStub, 'hardDeleteCostType').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeHardDelete(id) });
      expect(effects.hardDeleteCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeHardDeleteError('Error') })
      );
    });
  });

  describe('restoreCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const costtype = new CostTypeDto();
      spyOn(serviceStub, 'restore').and.returnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new RestoreCostType(id) });
      expect(effects.restoreCostType$).toBeObservable(hot('-a-|', { a: new CostTypeRestored(costtype) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error' );
      spyOn(serviceStub, 'restore').and.returnValue(response as any);

      actions = hot('-a-|', { a: new RestoreCostType(id) });
      expect(effects.restoreCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeRestoreError('Error') })
      );
    });
  });

  describe('duplicateCostType$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      spyOn(serviceStub, 'duplicateCostType').and.returnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new DuplicateCostType('1') });
      expect(effects.duplicateCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDuplicated(costtype) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const response = cold('#', null, 'Error' );
      spyOn(serviceStub, 'duplicateCostType').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DuplicateCostType('1') });
      expect(effects.duplicateCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeDuplicateError('Error') })
      );
    });
  });
});
