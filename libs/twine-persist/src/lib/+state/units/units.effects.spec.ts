import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { UnitsEffects } from './units.effects';
import {
  // LoadUnits,
  // UnitsLoaded,
  CreateUnit,
  UnitCreated,
  // UnitsError,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
  UnitOfMeasureAndMetadataError,
  LoadUnitOfMeasureAndMetadata,
  UnitOfMeasureAndMetadataLoaded
  // LoadUnitTypes,
  // UnitTypesLoaded,
  // UnitTypesLoadError
} from './units.actions';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from '../../units/service/units.service';
import { JsonPatch } from '../../CrudService';
import {
  UnitSystemService,
  UnitDto,
  UnitSystemDto,
  // LoadUnitSystems,
  // UnitSystemsLoaded,
  // UnitSystemsLoadError,
  UnitTypeService,
  UnitTypeDto
} from '@hcworkspace/twine-persist';
import { UnitOfMeasureAndMetadata } from '../../units/models/dto/unitOfMeasureAndMetadata';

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

    const unitSystemServiceStub: UnitSystemService = <any>{
      getUnitSystems() {}
    };

    const unitTypeServiceStub: UnitTypeService = <any>{
      getUnitTypes() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        UnitsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: UnitService, useFactory: () => unitServiceStub },
        { provide: UnitSystemService, useFactory: () => unitSystemServiceStub },
        { provide: UnitTypeService, useFactory: () => unitTypeServiceStub }
      ]
    });

    effects = TestBed.get(UnitsEffects);
  });

  // describe('loadUnits$', () => {
  //   it('should work', () => {
  //     const serviceStub = TestBed.get(UnitService);
  //     spyOn(serviceStub, 'getUnits').and.returnValue(of([]));

  //     actions = hot('-a-|', { a: new LoadUnits() });
  //     expect(effects.loadUnits$).toBeObservable(hot('-a-|', { a: new UnitsLoaded([]) }));
  //   });

  //   it('should emit an appropriate action error', () => {
  //     const serviceStub = TestBed.get(UnitService);
  //     const response = cold('#', null, { error: 'Error' });
  //     spyOn(serviceStub, 'getUnits').and.returnValue(response);

  //     actions = hot('-a-|', { a: new LoadUnits() });
  //     expect(effects.loadUnits$).toBeObservable(
  //       hot('-a-|', { a: new UnitsError({ id: undefined, message: 'Error', type: 'load' }) })
  //     );
  //   });
  // });

  describe('loadUnitOfMeasureAndMetadata$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(UnitService);
      const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
      spyOn(serviceStub, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata));

      actions = hot('-a-|', { a: new LoadUnitOfMeasureAndMetadata() });
      expect(effects.loadUnitOfMeasureAndMetadata$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataLoaded(unitOfMeasureAndMetadata) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getUnitsMetaData').and.returnValue(response);

      actions = hot('-a-|', { a: new LoadUnitOfMeasureAndMetadata() });
      expect(effects.loadUnitOfMeasureAndMetadata$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'load' }) })
      );
    });
  });

  describe('createUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(UnitService);
      const unit = new UnitDto();
      spyOn(serviceStub, 'add').and.returnValue(of(unit));

      actions = hot('-a-|', { a: new CreateUnit(unit) });
      expect(effects.createUnit$).toBeObservable(hot('-a-|', { a: new UnitCreated(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitService);
      const unit = new UnitDto();
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'add').and.returnValue(response);

      actions = hot('-a-|', { a: new CreateUnit(unit) });
      expect(effects.createUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'create' }) })
      );
    });
  });

  describe('editUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(UnitService);
      const unit = new UnitDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'update').and.returnValue(of(unit));

      actions = hot('-a-|', { a: new UnitEdit(unit, patch) });
      expect(effects.editUnit$).toBeObservable(hot('-a-|', { a: new UnitEdited(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitService);
      const unit = new UnitDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'update').and.returnValue(response);

      actions = hot('-a-|', { a: new UnitEdit(unit, patch) });
      expect(effects.editUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: undefined, message: 'Error', type: 'edit' }) })
      );
    });
  });

  describe('deleteUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(UnitService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'delete').and.returnValue(of(id));

      actions = hot('-a-|', { a: new DeleteUnit(id) });
      expect(effects.deleteUnit$).toBeObservable(hot('-a-|', { a: new UnitDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'delete').and.returnValue(response);

      actions = hot('-a-|', { a: new DeleteUnit(id) });
      expect(effects.deleteUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: id, message: 'Error', type: 'delete' }) })
      );
    });
  });

  describe('restoreUnit$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(UnitService);
      const id = 'Product-AAA';
      const unit = new UnitDto();
      spyOn(serviceStub, 'restore').and.returnValue(of(unit));

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(hot('-a-|', { a: new UnitRestored(unit) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitService);
      const id = 'Product-AAA';
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'restore').and.returnValue(response);

      actions = hot('-a-|', { a: new RestoreUnit(id) });
      expect(effects.restoreUnit$).toBeObservable(
        hot('-a-|', { a: new UnitOfMeasureAndMetadataError({ id: id, message: 'Error', type: 'restore' }) })
      );
    });
  });

  // describe('loadUnitsystems$', () => {
  //   it('should work', () => {
  //     let unitSystems = [new UnitSystemDto('1', 'US Customery'), new UnitSystemDto('2', 'Metric')];
  //     const serviceStub = TestBed.get(UnitSystemService);
  //     spyOn(serviceStub, 'getUnitSystems').and.returnValue(of(unitSystems));

  //     actions = hot('-a-|', { a: new LoadUnitSystems() });
  //     expect(effects.loadUnitSystems$).toBeObservable(hot('-a-|', { a: new UnitSystemsLoaded(unitSystems) }));
  //   });

  //   it('should emit an appropriate action error', () => {
  //     const serviceStub = TestBed.get(UnitSystemService);
  //     const response = cold('#', null, 'error');
  //     spyOn(serviceStub, 'getUnitSystems').and.returnValue(response);

  //     actions = hot('-a-|', { a: new LoadUnitSystems() });
  //     expect(effects.loadUnitSystems$).toBeObservable(hot('-a-|', { a: new UnitSystemsLoadError('error') }));
  //   });

  //   describe('loadUnittypes$', () => {
  //     it('should work', () => {
  //       let unitTypes = [new UnitTypeDto('1', 'count'), new UnitTypeDto('1', 'custom')];
  //       const serviceStub = TestBed.get(UnitTypeService);
  //       spyOn(serviceStub, 'getUnitTypes').and.returnValue(of(unitTypes));

  //       actions = hot('-a-|', { a: new LoadUnitTypes() });
  //       let result = [unitTypes[0]];
  //       expect(effects.loadUnitTypes$).toBeObservable(hot('-a-|', { a: new UnitTypesLoaded(result) }));
  //     });

  //     it('should emit an appropriate action error', () => {
  //       const serviceStub = TestBed.get(UnitTypeService);
  //       const response = cold('#', null, 'error');
  //       spyOn(serviceStub, 'getUnitTypes').and.returnValue(response);

  //       actions = hot('-a-|', { a: new LoadUnitTypes() });
  //       expect(effects.loadUnitTypes$).toBeObservable(hot('-a-|', { a: new UnitTypesLoadError('error') }));
  //     });
  //   });
  // });
});
