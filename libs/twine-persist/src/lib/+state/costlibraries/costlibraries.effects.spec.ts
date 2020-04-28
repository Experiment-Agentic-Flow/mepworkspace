import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { CostLibrariesEffects } from './costlibraries.effects';
import { LoadCostLibraries, CostLibrariesLoaded, CostLibrariesLoadError, CreateCostLibrary, CostLibraryCreated, CostLibraryCreateError, GetLibraryForSpreadsheet, GotLibraryForSpreadsheet, GetLibraryForSpreadsheetError, DeleteCostLibrary, CostLibraryUpdated, UpdateCostLibrary, CostLibraryUpdateError, CostLibraryDeleted, CostLibraryDeleteError, LoadCostLibrariesWithCostCenters } from './costlibraries.actions';
import { CostLibraryService } from '../../costlibraries/services/costlibrary.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JsonPatch } from '../../CrudService';

import { CostLibraryDto } from '../../costlibraries/models/costlibrary';


describe(CostLibrariesEffects.name, () => {
  let actions: Observable<any>;
  let effects: CostLibrariesEffects;

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getCostLibraries() { }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit an error action when there has been error retrieving cost libraries', () => {
      const serviceStub = TestBed.get(CostLibraryService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getCostLibraries').and.returnValue(response);

      actions = hot('-a', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a', { a: new CostLibrariesLoadError('Expected error') }));
    });
  });

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub = jasmine.createSpyObj('CostLibraryService', ['getCostLibraries']);
      serviceStub.getCostLibraries.and.returnValue(of([]));

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useValue: serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a-|', { a: new CostLibrariesLoaded([]) }));
    });
  });

  describe('createCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        createCostLibrary() { }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit actions for cost library created, with the payload of the created cost library', () => {

      const serviceStub = TestBed.get(CostLibraryService);

      const createdCostLibraryResponse = cold('a', { a: <any>{ id: 'costLibrary-id' } });
      spyOn(serviceStub, 'createCostLibrary').and.callFake((costLibrary) => {
        if (costLibrary.id === 'costLibrary-id') return createdCostLibraryResponse;
      });

      actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

      expect(effects.createCostlibraries$).toBeObservable(hot('-a', { a: new CostLibraryCreated(<any>{ id: 'costLibrary-id' }) }));
    });

    it('should emit an error action when there has been error creating an cost library', () => {
      const serviceStub = TestBed.get(CostLibraryService);

      const createCostLibraryResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createCostLibrary').and.returnValue(createCostLibraryResponse);

      actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

      expect(effects.createCostlibraries$).toBeObservable(hot('-a', { a: new CostLibraryCreateError('error') }));
    });
  });

  describe('getLibraryForSpreadsheet$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getLibraryForSpreadsheet() { }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit actions for get library for spreadsheet, with the payload of the got library for spreadsheet', () => {

      const serviceStub = TestBed.get(CostLibraryService);

      const gotCostLibraryForSpreadSheetResponse = cold('a', { a: <any>{ id: 'costLibrary-id' } });
      spyOn(serviceStub, 'getLibraryForSpreadsheet').and.callFake((costLibrary) => {
        if (costLibrary.id === 'costLibrary-id') return gotCostLibraryForSpreadSheetResponse;
      });

      actions = hot('-a', { a: new GetLibraryForSpreadsheet(<any>{ id: 'costLibrary-id' }) });

      expect(effects.getLibraryForSpreadsheet$).toBeObservable(hot('-a', { a: new GotLibraryForSpreadsheet(<any>{ id: 'costLibrary-id' }) }));
    });

    it('should emit an error action when there has been error getting cost library for spreadsheet', () => {
      const serviceStub = TestBed.get(CostLibraryService);

      const getCostLibraryForSpreadSheetResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getLibraryForSpreadsheet').and.returnValue(getCostLibraryForSpreadSheetResponse);

      actions = hot('-a', { a: new GetLibraryForSpreadsheet(<any>{ id: 'costLibrary-id' }) });

      expect(effects.getLibraryForSpreadsheet$).toBeObservable(hot('-a', { a: new GetLibraryForSpreadsheetError('error') }));
    });
  });

  describe('updateCostLibrary$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        update() { }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should work', () => {
      const serviceStub = TestBed.get(CostLibraryService);
      const patch = new JsonPatch();
      const id = '2';
      spyOn(serviceStub, 'update').and.returnValue(of(id));

      actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdated() }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(CostLibraryService);
      const patch = new JsonPatch();
      const id = '2';
      const response = cold("#", null, 'Error')
      spyOn(serviceStub, 'update').and.returnValue(response);

      actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdateError('Error') }));
    });
  });

  describe('deleteCostLibrary$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        delete() { }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should work', () => {
      const serviceStub = TestBed.get(CostLibraryService);
      const id = '2';
      spyOn(serviceStub, 'delete').and.returnValue(of(id));

      actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
      expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(CostLibraryService);
      const id = '2';
      const response = cold("#", null, 'Error')
      spyOn(serviceStub, 'delete').and.returnValue(response);

      actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
      expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleteError('Error') }));
    });
  });

  describe('loadCostlibrariesWithCostCenters$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getCostLibrariesWithCostCenters() {
        }
      }

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub }]
      });

      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit actions for load cost library with cost centers, with the payload of the cost libraries with cost centers', () => {

      const serviceStub = TestBed.get(CostLibraryService);

      const data = [{ 'id': 1 }];

      spyOn(serviceStub, 'getCostLibrariesWithCostCenters').and.returnValue(of(data));

      actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

      expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(hot('-a', { a: new CostLibrariesLoaded(<any>data) }));
    });

    it('should emit an error action when there has been error creating an cost library', () => {
      const serviceStub = TestBed.get(CostLibraryService);

      const costLibraryResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getCostLibrariesWithCostCenters').and.returnValue(costLibraryResponse);

      actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

      expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(hot('-a', { a: new CostLibrariesLoadError('error') }));
    });
  });
});
