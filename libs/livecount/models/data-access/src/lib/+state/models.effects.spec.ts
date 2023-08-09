import { Observable, of, throwError } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import * as TC from 'trimble-connect-sdk';
import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  let psetParams: PsetParams = { estimateId: 'estimateId', projectId: 'projectId', customerId: 'customerId' };
  let model: Model3D = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    projectId: 'projectId',
    customerId: 'customerId',
  };
  beforeEach(() => {
    service = MockService(ModelsService);
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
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
      actions = hot('-a-|', { a: ModelsActions.loadModels({ psetParams }) });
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
      actions = hot('-a-|', { a: ModelsActions.loadModels({ psetParams }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinition({ psetParams }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createLibrary when loadmodels returns error status 404', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(throwError({ status: 404 }));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ psetParams }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrary({ psetParams }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      actions = hot('a', { a: ModelsActions.loadModels({ psetParams }) });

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
      actions = hot('-a-|', { a: ModelsActions.createLibrary({ psetParams }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrarySuccess({ psetParams }),
      });
      expect(effects.createLibrary$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error creating library', () => {
      actions = hot('a', { a: ModelsActions.createLibrary({ psetParams }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'createLibrary').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.createLibrary$.subscribe((result) => expect(result.type).toEqual(ModelsActions.createLibraryError.type));
    });
    it('should dispatch createLibrarySuccess where error status is 409 duplicate', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'createLibrary').and.returnValue(throwError({ status: 409 }));
      actions = hot('-a-|', {
        a: ModelsActions.createLibrary({ psetParams }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrarySuccess({ psetParams }),
      });
      expect(effects.createLibrary$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createLibrarySuccess$', () => {
    it('should dispatch createDefinition', () => {
      actions = hot('-a-|', { a: ModelsActions.createLibrarySuccess({ psetParams }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinition({ psetParams }),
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
        a: ModelsActions.createDefinition({ psetParams }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinitionSuccess({ psetParams }),
      });
      expect(effects.createDefinition$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit an error action when there has been error creating definition', () => {
      actions = hot('a', { a: ModelsActions.createDefinition({ psetParams }) });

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
        a: ModelsActions.createDefinition({ psetParams }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.createDefinitionSuccess({ psetParams }),
      });
      expect(effects.createDefinition$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createDefinitionSuccess$', () => {
    it('should dispatch addOrUpdateModel', () => {
      actions = hot('-a-|', { a: ModelsActions.createDefinitionSuccess({ psetParams }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addOrUpdateModel({ model }),
      });
      expect(effects.createDefinitionSuccess$).toBeObservable(expected);
    });
  });

  describe('addOrUpdateModel$', () => {
    it('should dispatch addOrUpdateModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const psetResponse: TC.PSetResponse = <any>{
        link: 'modelId',
      };
      const serviceResponse: TC.ServiceResponse<TC.PSetResponse> = <any>{
        data: psetResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', { a: ModelsActions.addOrUpdateModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addOrUpdateModelSuccess({ model }),
      });
      expect(effects.addOrUpdateModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions = hot('a', { a: ModelsActions.addOrUpdateModel({ model }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.addOrUpdateModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.addOrUpdateModelError.type));
    });
    it('should dispatch createLibrary when addOrUpdateModel returns error status 404', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError({ status: 404 }));

      actions = hot('-a-|', { a: ModelsActions.addOrUpdateModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrary({ psetParams }),
      });
      expect(effects.addOrUpdateModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('addOrUpdateModelSuccess$', () => {
    it('should dispatch loadModels$', () => {
      actions = hot('-a-|', { a: ModelsActions.addOrUpdateModelSuccess({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.loadModels({ psetParams }),
      });
      expect(effects.addOrUpdateModelSuccess$).toBeObservable(expected);
    });
  });
});
