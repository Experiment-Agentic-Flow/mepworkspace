import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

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
  UnitRestored,
} from './units.actions';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from '../services/units.service';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { hot, cold } from 'jasmine-marbles';
import { UnitDto } from '../models/dto/unit-dto';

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
      getUnitsMetaData() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        UnitsEffects,
        provideMockActions(() => actions),
        { provide: UnitService, useFactory: () => unitServiceStub },
      ],
    });

    effects = TestBed.inject(UnitsEffects);
  });

  describe('loadUnitOfMeasureAndMetadata$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
      jest.spyOn(serviceStub, 'getUnitsMetaData').mockReturnValue(of(unitOfMeasureAndMetadata) as any);

      actions = hot('-a-|', { a: new LoadUnitOfMeasureAndMetadata() });
      expect(effects.loadUnitOfMeasureAndMetadata$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataLoaded(unitOfMeasureAndMetadata) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(serviceStub, 'getUnitsMetaData').mockReturnValue(response as any);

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
      jest.spyOn(serviceStub, 'add').mockReturnValue(of(unit) as any);

      actions = hot('-a-|', { a: new CreateUnit(unit) });
      expect(effects.createUnit$).toBeObservable(hot('-a-|', { a: new UnitCreated(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(serviceStub, 'add').mockReturnValue(response as any);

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
      jest.spyOn(serviceStub, 'update').mockReturnValue(of(unit) as any);

      actions = hot('-a-|', { a: new UnitEdit(unit, patch) });
      expect(effects.editUnit$).toBeObservable(hot('-a-|', { a: new UnitEdited(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const unit = new UnitDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(serviceStub, 'update').mockReturnValue(response as any);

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
      jest.spyOn(serviceStub, 'delete').mockReturnValue(of(true) as any);

      actions = hot('-a-|', { a: new DeleteUnit(id) });
      expect(effects.deleteUnit$).toBeObservable(hot('-a-|', { a: new UnitDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(serviceStub, 'delete').mockReturnValue(response as any);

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
      jest.spyOn(serviceStub, 'restore').mockReturnValue(of(unit) as any);

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(hot('-a-|', { a: new UnitRestored(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(serviceStub, 'restore').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: id, message: 'Error', type: 'restore' }) })
      );
    });
  });
});
