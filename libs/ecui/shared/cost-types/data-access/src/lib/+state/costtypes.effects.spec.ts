import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';

import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypeService } from '../services/costtypes.service';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { cold, hot } from 'jasmine-marbles';
import {
  CostTypeCreated,
  CostTypeDelete,
  CostTypeDeleteError,
  CostTypeDeleted,
  CostTypeDuplicateError,
  CostTypeDuplicated,
  CostTypeEdit,
  CostTypeEditError,
  CostTypeEdited,
  CostTypeHardDelete,
  CostTypeHardDeleteError,
  CostTypeHardDeleted,
  CostTypeRestoreError,
  CostTypeRestored,
  CosttypesLoadError,
  CosttypesLoaded,
  CreateCostType,
  DuplicateCostType,
  LoadCosttypes,
  RestoreCostType,
} from './costtypes.actions';
import { CosttypesEffects } from './costtypes.effects';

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
      duplicateCostType() {},
    };
    TestBed.configureTestingModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CosttypesEffects,
        provideMockActions(() => actions),
        { provide: CosttypeService, useFactory: () => serviceStub },
      ],
    });
    effects = TestBed.inject(CosttypesEffects);
  });

  describe('loadCosttypes$', () => {
    it('should emit loaded actions when cost types load succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      jest.spyOn(serviceStub, 'getAllCostTypes').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadCosttypes() });
      expect(effects.loadCosttypes$).toBeObservable(hot('-a-|', { a: new CosttypesLoaded([]) }));
    });

    it('should emit load error actions when retrieving cost types fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);

      const response = cold('#', null, 'Expected error');
      jest.spyOn(serviceStub, 'getAllCostTypes').mockReturnValue(response as any);

      actions = hot('-a', { a: new LoadCosttypes() });
      expect(effects.loadCosttypes$).toBeObservable(hot('-a', { a: new CosttypesLoadError('Expected error') }));
    });
  });

  describe('createCostType$', () => {
    it('should emit created actions when cost type creation succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      jest.spyOn(serviceStub, 'add').mockReturnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CreateCostType(costtype) });
      expect(effects.createCostType$).toBeObservable(hot('-a-|', { a: new CostTypeCreated(costtype) }));
    });

    it('should emit load error actions when cost type creation fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const response = cold('#', null, 'Error');
      jest.spyOn(serviceStub, 'add').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new CreateCostType(costtype) });
      expect(effects.createCostType$).toBeObservable(hot('-a-|', { a: new CosttypesLoadError('Error') }));
    });
  });

  describe('editCostType$', () => {
    it('should emit edited actions when cost type update succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const patch = new JsonPatch();
      jest.spyOn(serviceStub, 'update').mockReturnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CostTypeEdit(costtype, patch) });
      expect(effects.editCostType$).toBeObservable(hot('-a-|', { a: new CostTypeEdited(costtype) }));
    });

    it('should emit edit error actions when cost type update fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' } as HttpErrorResponse);
      jest.spyOn(serviceStub, 'update').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeEdit(costtype, patch) });
      expect(effects.editCostType$).toBeObservable(
        hot('-a-|', { a: new CostTypeEditError({ id: undefined, error: { error: 'Error' } as HttpErrorResponse }) })
      );
    });
  });

  describe('deleteCostType$', () => {
    it('should emit deleted actions when cost type delete succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      jest.spyOn(serviceStub, 'delete').mockReturnValue(of(true) as any);

      actions = hot('-a-|', { a: new CostTypeDelete(id) });
      expect(effects.deleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDeleted(id) }));
    });

    it('should emit delete error actions when cost type delete fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      jest.spyOn(serviceStub, 'delete').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeDelete(id) });
      expect(effects.deleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDeleteError('Error') }));
    });
  });

  describe('hardDeleteCostType$', () => {
    it('should emit hard deleted actions when hard delete succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const costtype = new CostTypeDto();
      costtype.id = 'Product-AAA';
      jest.spyOn(serviceStub, 'hardDeleteCostType').mockReturnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new CostTypeHardDelete(id) });
      expect(effects.hardDeleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeHardDeleted(id) }));
    });

    it('should emit hard delete error actions when hard delete fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      jest.spyOn(serviceStub, 'hardDeleteCostType').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new CostTypeHardDelete(id) });
      expect(effects.hardDeleteCostType$).toBeObservable(hot('-a-|', { a: new CostTypeHardDeleteError('Error') }));
    });
  });

  describe('restoreCostType$', () => {
    it('should emit restored actions when cost type restore succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const costtype = new CostTypeDto();
      jest.spyOn(serviceStub, 'restore').mockReturnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new RestoreCostType(id) });
      expect(effects.restoreCostType$).toBeObservable(hot('-a-|', { a: new CostTypeRestored(costtype) }));
    });

    it('should emit restore error actions when cost type restore fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      jest.spyOn(serviceStub, 'restore').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new RestoreCostType(id) });
      expect(effects.restoreCostType$).toBeObservable(hot('-a-|', { a: new CostTypeRestoreError('Error') }));
    });
  });

  describe('duplicateCostType$', () => {
    it('should emit duplicated actions when cost type duplicate succeeds', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      jest.spyOn(serviceStub, 'duplicateCostType').mockReturnValue(of(costtype) as any);

      actions = hot('-a-|', { a: new DuplicateCostType('1') });
      expect(effects.duplicateCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDuplicated(costtype) }));
    });

    it('should emit duplicate error actions when cost type duplicate fails', () => {
      const serviceStub = TestBed.inject(CosttypeService);
      const costtype = new CostTypeDto();
      const response = cold('#', null, 'Error');
      jest.spyOn(serviceStub, 'duplicateCostType').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new DuplicateCostType('1') });
      expect(effects.duplicateCostType$).toBeObservable(hot('-a-|', { a: new CostTypeDuplicateError('Error') }));
    });
  });
});
