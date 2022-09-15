import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';

import { CostLibrariesEffects } from './costlibraries.effects';
import {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreated,
  CostLibraryCreateError,
  GetLibraryForSpreadsheet,
  GotLibraryForSpreadsheet,
  GetLibraryForSpreadsheetError,
  DeleteCostLibrary,
  CostLibraryUpdated,
  UpdateCostLibrary,
  CostLibraryUpdateError,
  CostLibraryDeleted,
  CostLibraryDeleteError,
  LoadCostLibrariesWithCostCenters,
} from './costlibraries.actions';
import { CostLibraryCreateDto, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

import { CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { LibraryDataDto } from '../../models/dto/costlibraries/librarydata';
import { hot, cold } from 'jasmine-marbles';

describe(CostLibrariesEffects.name, () => {
  let actions: Observable<any>;
  let effects: CostLibrariesEffects;

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getCostLibraries() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should emit an error action when there has been error retrieving cost libraries', () => {
      const serviceStub = TestBed.inject(CostLibraryService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getCostLibraries').and.returnValue(response as Observable<CostLibraryDto[]>);

      actions = hot('-a', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a', { a: new CostLibrariesLoadError('Expected error') }));
    });
  });

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub = jasmine.createSpyObj('CostLibraryService', ['getCostLibraries']);
      serviceStub.getCostLibraries.and.returnValue(of([]) as Observable<CostLibraryDto[]>);

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useValue: serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a-|', { a: new CostLibrariesLoaded([]) }));
    });
  });

  describe('createCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        createCostLibrary() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should emit actions for cost library created, with the payload of the created cost library', () => {
      const serviceStub = TestBed.inject(CostLibraryService);

      const createdCostLibraryResponse = cold('a', { a: <any>{ id: 'costLibrary-id' } });
      spyOn(serviceStub, 'createCostLibrary').and.callFake((costLibrary) => {
        if (costLibrary.id === 'costLibrary-id') return createdCostLibraryResponse as Observable<CostLibraryCreateDto>;
      });

      actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

      expect(effects.createCostlibraries$).toBeObservable(
        hot('-a', { a: new CostLibraryCreated(<any>{ id: 'costLibrary-id' }) })
      );
    });

    it('should emit an error action when there has been error creating an cost library', () => {
      const serviceStub = TestBed.inject(CostLibraryService);

      const createCostLibraryResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createCostLibrary').and.returnValue(
        createCostLibraryResponse as Observable<CostLibraryCreateDto>
      );

      actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

      expect(effects.createCostlibraries$).toBeObservable(hot('-a', { a: new CostLibraryCreateError('error') }));
    });
  });

  describe('getLibraryForSpreadsheet$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getLibraryForSpreadsheet() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should emit actions for get library for spreadsheet, with the payload of the got library for spreadsheet', () => {
      // tslint:disable-next-line: deprecation
      const serviceStub = TestBed.get(CostLibraryService);

      const gotCostLibraryForSpreadSheetResponse = cold('a', { a: <any>{ id: 'costLibrary-id', items: [] } });
      spyOn(serviceStub, 'getLibraryForSpreadsheet').and.callFake((costLibrary) => {
        if (costLibrary.id === 'costLibrary-id')
          return gotCostLibraryForSpreadSheetResponse as Observable<LibraryDataDto>;
      });

      actions = hot('-a', { a: new GetLibraryForSpreadsheet(<any>{ id: 'costLibrary-id' }) });

      expect(effects.getLibraryForSpreadsheet$).toBeObservable(
        hot('-a', { a: new GotLibraryForSpreadsheet(<any>{ id: 'costLibrary-id', items: [] }) })
      );
    });

    it('should emit an error action when there has been error getting cost library for spreadsheet', () => {
      const serviceStub = TestBed.inject(CostLibraryService);

      const getCostLibraryForSpreadSheetResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getLibraryForSpreadsheet').and.returnValue(
        getCostLibraryForSpreadSheetResponse as Observable<LibraryDataDto>
      );

      actions = hot('-a', { a: new GetLibraryForSpreadsheet(<any>{ id: 'costLibrary-id' }) });

      expect(effects.getLibraryForSpreadsheet$).toBeObservable(
        hot('-a', { a: new GetLibraryForSpreadsheetError('error') })
      );
    });
  });

  describe('updateCostLibrary$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        update() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should work', () => {
      const serviceStub = TestBed.inject(CostLibraryService);
      const patch = new JsonPatch();
      const id = '2';
      spyOn(serviceStub, 'update').and.returnValue(of(id) as Observable<unknown>);

      actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdated(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CostLibraryService);
      const patch = new JsonPatch();
      const id = '2';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'update').and.returnValue(response as Observable<unknown>);

      actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdateError('Error') }));
    });
  });

  describe('deleteCostLibrary$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        delete() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      effects = TestBed.inject(CostLibrariesEffects);
    });

    it('should work', () => {
      // tslint:disable-next-line: deprecation
      const serviceStub = TestBed.get(CostLibraryService);
      const id = '2';
      spyOn(serviceStub, 'delete').and.returnValue(of(id) as Observable<unknown>);

      actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
      expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CostLibraryService);
      const id = '2';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'delete').and.returnValue(response as Observable<boolean>);

      actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
      expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleteError('Error') }));
    });
  });

  describe('loadCostlibrariesWithCostCenters$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any>{
        getCostLibrariesWithCostCenters() {},
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          HttpClientTestingModule,
        ],
        providers: [
          CostLibrariesEffects,
          DataPersistence,
          provideMockActions(() => actions),
          { provide: CostLibraryService, useFactory: () => serviceStub },
        ],
      });

      // tslint:disable-next-line: deprecation
      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit actions for load cost library with cost centers, with the payload of the cost libraries with cost centers', () => {
      // tslint:disable-next-line: deprecation
      const serviceStub = TestBed.get(CostLibraryService);

      const data = [{ id: 1 }];

      spyOn(serviceStub, 'getCostLibrariesWithCostCenters').and.returnValue(of(data) as any);

      actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

      expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(
        hot('-a', { a: new CostLibrariesLoaded(<any>data) })
      );
    });

    it('should emit an error action when there has been error creating an cost library', () => {
      const serviceStub = TestBed.inject(CostLibraryService);

      const costLibraryResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getCostLibrariesWithCostCenters').and.returnValue(costLibraryResponse as any);

      actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

      expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(
        hot('-a', { a: new CostLibrariesLoadError('error') })
      );
    });
  });
});
