import { Observable, of, throwError } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed, fakeAsync } from '@angular/core/testing';
import { StoreModule, props } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { MockService } from 'ng-mocks';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { ModelsStateService } from '../application-services/models-state.service';
import * as TC from 'trimble-connect-sdk';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { HttpErrorResponse } from '@angular/common/http';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  let stateService: ModelsStateService = <any>{
    customerId$: of('customerId'),
    selectedEstimateId$: of('estimateId'),
    selectedProjectId$: of('projectId'),
  };
  beforeEach(() => {
    service = MockService(ModelsService);
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
        { provide: ModelsStateService, useFactory: () => stateService },
      ],
    });
    effects = TestBed.inject(ModelsEffects);
  });

  describe('loadModels$', () => {
    it('should dispatch modelsLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const listPsetResponse: TC.ListPSetsResponse = <any>{
        items: [
          {
            props: {
              id: 'id1',
              name: '3DModel1',
              thumbnailPath: 'mode1.png',
              status: '1',
              createdDate: '21/06/23',
              estimateId: 'estimateId',
              projectId: 'projectId',
            },
          },
        ],
      };
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(of(listPsetResponse));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ estimateId: 'ID', projectId: 'ProjectID' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.modelsLoaded({ models: [listPsetResponse.items[0].props as Model3D] }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should dispatch createDefinition when models list is empty', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const listPsetResponse: TC.ListPSetsResponse = <any>{
        items: [],
      };
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(of(listPsetResponse));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ estimateId: 'estimateId', projectId: 'projectId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinition({ estimateId: 'estimateId', projectId: 'projectId' }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createLibrary when loadmodels returns error status 404', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(throwError({ status: 404 }));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ estimateId: 'estimateId', projectId: 'projectId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrary({ projectId: 'projectId', customerId: 'customerId' }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      actions = hot('a', { a: ModelsActions.loadModels({ estimateId: 'ID', projectId: 'ProjectID' }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'loadModels').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('createLibrary$', () => {
    it('should dispatch createLibrarySuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const libraryResponse: TC.LibraryResponse = <any>{
        id: 'Library',
      };
      const serviceResponse: TC.ServiceResponse<TC.LibraryResponse> = <any>{
        data: libraryResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(serviceStub, 'createLibrary').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', { a: ModelsActions.createLibrary({ projectId: 'projectId', customerId: 'customerId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrarySuccess(),
      });
      expect(effects.createLibrary$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error creating library', () => {
      actions = hot('a', { a: ModelsActions.createLibrary({ projectId: 'projectId', customerId: 'customerId' }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'createLibrary').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.createLibrary$.subscribe((result) => expect(result.type).toEqual(ModelsActions.createLibraryError.type));
    });
    it('should dispatch createLibrarySuccess where error status is 409 duplicate', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'createLibrary').and.returnValue(throwError({ status: 409 }));
      actions = hot('-a-|', {
        a: ModelsActions.createLibrary({ projectId: 'projectId', customerId: 'customerId' }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrarySuccess(),
      });
      expect(effects.createLibrary$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createLibrarySuccess$', () => {
    it('should dispatch createDefinition', () => {
      actions = hot('-a-|', { a: ModelsActions.createLibrarySuccess() });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinition({ projectId: 'projectId', estimateId: 'estimateId' }),
      });
      expect(effects.createLibrarySuccess$).toBeObservable(expected);
    });
  });

  describe('createDefinition$', () => {
    it('should dispatch createDefinitionSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const definitionResponse: TC.DefinitionResponse = <any>{
        id: 'DefinitionID',
      };
      const serviceResponse: TC.ServiceResponse<TC.DefinitionResponse> = <any>{
        data: definitionResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(serviceStub, 'createDefinition').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', {
        a: ModelsActions.createDefinition({ projectId: 'projectId', estimateId: 'estimateId' }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinitionSuccess(),
      });
      expect(effects.createDefinition$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit an error action when there has been error creating definition', () => {
      actions = hot('a', { a: ModelsActions.createDefinition({ projectId: 'projectId', estimateId: 'estimateId' }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'createDefinition').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.createDefinition$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.createDefinitionError.type)
      );
    });
    it('should dispatch createDefinitionSuccess where error status is 409 duplicate', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'createDefinition').and.returnValue(throwError({ status: 409 }));
      actions = hot('-a-|', {
        a: ModelsActions.createDefinition({ projectId: 'projectId', estimateId: 'estimateId' }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinitionSuccess(),
      });
      expect(effects.createDefinition$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createDefinitionSuccess$', () => {
    it('should dispatch addModels', () => {
      actions = hot('-a-|', { a: ModelsActions.createDefinitionSuccess() });
      let model: Model3D = {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'mode1.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateId',
        projectId: 'projectId',
      };
      const expected = hot('-a-|', {
        a: ModelsActions.addModel({ model }),
      });
      expect(effects.createDefinitionSuccess$).toBeObservable(expected);
    });
  });

  describe('addModel$', () => {
    it('should dispatch addModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const psetResponse: TC.PSetResponse = <any>{
        link: 'modelId',
      };
      const serviceResponse: TC.ServiceResponse<TC.PSetResponse> = <any>{
        data: psetResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      let model: Model3D = {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'mode1.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateId',
        projectId: 'projectId',
      };
      const serviceSpy = spyOn(serviceStub, 'addModel').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess(),
      });
      expect(effects.addModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      let model: Model3D = {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'mode1.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateId',
        projectId: 'projectId',
      };
      actions = hot('a', { a: ModelsActions.addModel({ model }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.addModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.addModelError.type));
    });
    it('should dispatch createLibrary when addModel returns error status 404', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'addModel').and.returnValue(throwError({ status: 404 }));
      let model: Model3D = {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'mode1.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateId',
        projectId: 'projectId',
      };
      actions = hot('-a-|', { a: ModelsActions.addModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrary({ projectId: 'projectId', customerId: 'customerId' }),
      });
      expect(effects.addModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('addModelSuccess$', () => {
    it('should dispatch loadModels$', () => {
      actions = hot('-a-|', { a: ModelsActions.addModelSuccess() });
      const expected = hot('-a-|', {
        a: ModelsActions.loadModels({ projectId: 'projectId', estimateId: 'estimateId' }),
      });
      expect(effects.addModelSuccess$).toBeObservable(expected);
    });
  });
});
