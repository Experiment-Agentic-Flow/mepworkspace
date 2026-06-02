import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { CostLibrariesEffects } from './costlibraries.effects';
import {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreated,
  CostLibraryCreateError,
  DeleteCostLibrary,
  CostLibraryUpdated,
  UpdateCostLibrary,
  CostLibraryUpdateError,
  CostLibraryDeleted,
  CostLibraryDeleteError,
  LoadCostLibrariesWithCostCenters,
} from './costlibraries.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { LibraryDataDto } from '../../models/dto/costlibraries/librarydata';
import { CostLibraryService } from '../../services/costlibrary.service';
import { CostLibraryDto } from '../../models/dto/costlibraries/cost-library-dto.interface';
import { CostLibraryCreateDto } from '../../models/dto/costlibraries/cost-library-create-dto.interface';
import { hot, cold } from 'jasmine-marbles';

describe(CostLibrariesEffects.name, () => {
  let actions: Observable<any>;
  let effects: CostLibrariesEffects;

  describe('loadCostlibraries$', () => {
    describe('when loading cost libraries fails', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          getCostLibraries() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit an error action when there has been error retrieving cost libraries', () => {
        const serviceStub = TestBed.inject(CostLibraryService);

        const response = cold('#', null, 'Expected error');
        jest.spyOn(serviceStub, 'getCostLibraries').mockReturnValue(response as Observable<CostLibraryDto[]>);

        actions = hot('-a', { a: new LoadCostLibraries() });
        expect(effects.loadCostlibraries$).toBeObservable(hot('-a', { a: new CostLibrariesLoadError('Expected error') }));
      });
    });

    describe('when loading cost libraries succeeds', () => {
      beforeEach(() => {
        const serviceStub = {
          getCostLibraries: jest.fn().mockReturnValue(of([]) as Observable<CostLibraryDto[]>),
        };

        TestBed.configureTestingModule({
          imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([])],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useValue: serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit loaded cost libraries when loading cost libraries succeeds', () => {
        actions = hot('-a-|', { a: new LoadCostLibraries() });
        expect(effects.loadCostlibraries$).toBeObservable(hot('-a-|', { a: new CostLibrariesLoaded([]) }));
      });
    });
  });

  describe('createCostlibraries$', () => {
    describe('when creating a cost library succeeds', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          createCostLibrary() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit actions for cost library created, with the payload of the created cost library', () => {
        const serviceStub = TestBed.inject(CostLibraryService);

        const createdCostLibraryResponse = cold('a', { a: <any>{ id: 'costLibrary-id' } });
        jest.spyOn(serviceStub, 'createCostLibrary').mockImplementation((costLibrary) => {
          if (costLibrary.id === 'costLibrary-id') {
            return createdCostLibraryResponse as Observable<CostLibraryCreateDto>;
          }
        });

        actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

        expect(effects.createCostlibraries$).toBeObservable(
          hot('-a', { a: new CostLibraryCreated(<any>{ id: 'costLibrary-id' }) })
        );
      });
    });

    describe('when creating a cost library fails', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          createCostLibrary() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit an error action when there has been error creating an cost library', () => {
        const serviceStub = TestBed.inject(CostLibraryService);

        const createCostLibraryResponse = cold('#', null, 'error');
        jest.spyOn(serviceStub, 'createCostLibrary').mockReturnValue(
          createCostLibraryResponse as Observable<CostLibraryCreateDto>
        );

        actions = hot('-a', { a: new CreateCostLibrary(<any>{ id: 'costLibrary-id' }) });

        expect(effects.createCostlibraries$).toBeObservable(hot('-a', { a: new CostLibraryCreateError('error') }));
      });
    });
  });

  describe('updateCostLibrary$', () => {
    describe('when updating a cost library succeeds', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          update() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit updated action when updating a cost library succeeds', () => {
        const serviceStub = TestBed.inject(CostLibraryService);
        const patch = new JsonPatch();
        const id = '2';
        jest.spyOn(serviceStub, 'update').mockReturnValue(of(id) as Observable<unknown>);

        actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
        expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdated(id) }));
      });
    });

    describe('when updating a cost library fails', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          update() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit an appropriate action error when updating a cost library fails', () => {
        const serviceStub = TestBed.inject(CostLibraryService);
        const patch = new JsonPatch();
        const id = '2';
        const response = cold('#', null, 'Error');
        jest.spyOn(serviceStub, 'update').mockReturnValue(response as Observable<unknown>);

        actions = hot('-a-|', { a: new UpdateCostLibrary(id, patch) });
        expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryUpdateError('Error') }));
      });
    });
  });

  describe('deleteCostLibrary$', () => {
    describe('when deleting a cost library succeeds', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          delete() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit deleted action when deleting a cost library succeeds', () => {
        const serviceStub = TestBed.inject(CostLibraryService);
        const id = '2';
        jest.spyOn(serviceStub, 'delete').mockReturnValue(of(true));

        actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
        expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleted(id) }));
      });
    });

    describe('when deleting a cost library fails', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          delete() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit an appropriate action error when deleting a cost library fails', () => {
        const serviceStub = TestBed.inject(CostLibraryService);
        const id = '2';
        const response = cold('#', null, 'Error');
        jest.spyOn(serviceStub, 'delete').mockReturnValue(response as Observable<boolean>);

        actions = hot('-a-|', { a: new DeleteCostLibrary(id) });
        expect(effects.deleteCostLibrary$).toBeObservable(hot('-a-|', { a: new CostLibraryDeleteError('Error') }));
      });
    });
  });

  describe('loadCostlibrariesWithCostCenters$', () => {
    describe('when loading cost libraries with cost centers succeeds', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          getCostLibrariesWithCostCenters() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit actions for load cost library with cost centers, with the payload of the cost libraries with cost centers', () => {
        const serviceStub = TestBed.inject(CostLibraryService);

        const data = [{ id: 1 }];

        jest.spyOn(serviceStub, 'getCostLibrariesWithCostCenters').mockReturnValue(of(data) as any);

        actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

        expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(
          hot('-a', { a: new CostLibrariesLoaded(<any>data) })
        );
      });
    });

    describe('when loading cost libraries with cost centers fails', () => {
      beforeEach(() => {
        const serviceStub: CostLibraryService = <any>{
          getCostLibrariesWithCostCenters() {},
        };

        TestBed.configureTestingModule({
          imports: [
            HttpClientModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            HttpClientTestingModule,
          ],
          providers: [
            CostLibrariesEffects,
            provideMockActions(() => actions),
            { provide: CostLibraryService, useFactory: () => serviceStub },
          ],
        });

        effects = TestBed.inject(CostLibrariesEffects);
      });

      it('should emit an error action when there has been error creating an cost library', () => {
        const serviceStub = TestBed.inject(CostLibraryService);

        const costLibraryResponse = cold('#', null, 'error');
        jest.spyOn(serviceStub, 'getCostLibrariesWithCostCenters').mockReturnValue(costLibraryResponse as any);

        actions = hot('-a', { a: new LoadCostLibrariesWithCostCenters() });

        expect(effects.loadCostlibrariesWithCostCenters$).toBeObservable(
          hot('-a', { a: new CostLibrariesLoadError('error') })
        );
      });
    });
  });
});
