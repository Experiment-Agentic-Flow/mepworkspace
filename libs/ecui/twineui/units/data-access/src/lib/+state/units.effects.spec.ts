import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';

import { UnitsEffects } from './units.effects';
import {
  UnitOfMeasureAndMetadataError,
  LoadUnitOfMeasureAndMetadata,
  UnitOfMeasureAndMetadataLoaded,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored
} from './units.actions';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from '../services/units.service';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';

describe('UnitsEffects', () => {
  let actions: Observable<any>;
  let effects: UnitsEffects;

  beforeEach(() => {
    const unitServiceStub: UnitService = <any>{
      getUnits() {},
      add() {},
      update() {},
      delete() {},
      restore() {},
      getUnitsMetaData() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        UnitsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: UnitService, useFactory: () => unitServiceStub }
      ]
    });

    effects = TestBed.inject(UnitsEffects);
  });

  describe('loadUnitOfMeasureAndMetadata$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
      spyOn(serviceStub, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata) as any);

      actions = hot('-a-|', { a: new LoadUnitOfMeasureAndMetadata() });
      expect(effects.loadUnitOfMeasureAndMetadata$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataLoaded(unitOfMeasureAndMetadata) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getUnitsMetaData').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LoadUnitOfMeasureAndMetadata() });
      expect(effects.loadUnitOfMeasureAndMetadata$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'load' }) })
      );
    });
  });

  describe('createUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      spyOn(serviceStub, 'add').and.returnValue(of(unit) as any);

      actions = hot('-a-|', { a: new CreateUnit(unit) });
      expect(effects.createUnit$).toBeObservable(hot('-a-|', { a: new UnitCreated(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'add').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CreateUnit(unit) });
      expect(effects.createUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'create' }) })
      );
    });
  });

  describe('editUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'update').and.returnValue(of(unit) as any);

      actions = hot('-a-|', { a: new UnitEdit(unit, patch) });
      expect(effects.editUnit$).toBeObservable(hot('-a-|', { a: new UnitEdited(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new UnitEdit(unit, patch) });
      expect(effects.editUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'edit' }) })
      );
    });
  });

  describe('deleteUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: new DeleteUnit(id) });
      expect(effects.deleteUnit$).toBeObservable(hot('-a-|', { a: new UnitDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DeleteUnit(id) });
      expect(effects.deleteUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: id, message: 'Error', type: 'delete' }) })
      );
    });
  });

  describe('restoreUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      const unit = new UnitDto();
      spyOn(serviceStub, 'restore').and.returnValue(of(unit) as any);

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(hot('-a-|', { a: new UnitRestored(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'restore').and.returnValue(response as any);

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: id, message: 'Error', type: 'restore' }) })
      );
    });
  });
});
