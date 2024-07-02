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
import { AddModelDetails, Model3D, PsetParams } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from './models.facade';
import { MappingQuantities } from 'libs/livecount/models/feature/src/lib/assets/default-data/mapping-quantities';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  let modelsFacade: ModelsFacade;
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
    connectFileId: 'connectFileId',
  };
  let addmodel: AddModelDetails = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    projectId: 'projectId',
    customerId: 'customerId',
    connectFileId: 'connectFileId',
    itemTypes: ['other', 'beam', 'column'],
    modelProperties: ['Class,Tekla Common', 'Frame Width,Construction'],
    groupProperties: ['Class,Tekla Common'],
    quantityMappings: [{quantityName: MappingQuantities.width, mappingFields: ["Frame Width,Construction"]}]
  };
  beforeEach(() => {
    service = MockService(ModelsService);
    modelsFacade = MockService(ModelsFacade, {
      models$: of([
        {
          id: 'id2',
          name: '3DModel2',
          thumbnailPath: 'model.png',
          status: '2',
          createdDate: '21/06/23',
          estimateId: 'estimateId',
          projectId: 'projectId',
          customerId: 'customerId',
          connectFileId: 'connectFileId',
        },
      ]),
      modelsLoaded$: of(true),
      modelsLoadError$: of(false),
      selectedConnectFileId$: of(''),
      model3DTakeoffItemsAdded$: of(true),
      model3DTakeoffItemsAdding$: of(true),
    });
    spyOnAllFunctions(modelsFacade);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
        { provide: ModelsFacade, useFactory: () => modelsFacade },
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
      const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addmodel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess({ model: addmodel }),
      });
      expect(effects.addModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions = hot('a', { a: ModelsActions.addModel({ model: addmodel }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.addModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.addModelError.type));
    });
    it('should dispatch createLibrary when addModel returns error status 404', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError({ status: 404 }));

      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addmodel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.createLibrary({ psetParams }),
      });
      expect(effects.addModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateModel$', () => {
    it('should dispatch updateModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const psetResponse: TC.PSetResponse = <any>{
        link: 'modelId',
      };
      const serviceResponse: TC.ServiceResponse<TC.PSetResponse> = <any>{
        data: psetResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(of(serviceResponse));
      actions = hot('-a-|', { a: ModelsActions.updateModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.updateModelSuccess({ model }),
      });
      expect(effects.updateModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error updating model', () => {
      actions = hot('a', { a: ModelsActions.updateModel({ model }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.updateModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.updateModelError.type));
    });
  });

  describe('deleteModel$', () => {
    it('should dispatch deleteModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceResponse: TC.ServiceResponse<TC.PSetResponse> = <any>{
        props: model,
      };
      const serviceSpy = spyOn(serviceStub, 'deleteModel').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: ModelsActions.deleteModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.deleteModelSuccess({ modelId: model.id }),
      });

      expect(effects.deleteModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error deleting model', () => {
      actions = hot('a', { a: ModelsActions.deleteModel({ model }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'deleteModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.deleteModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.deleteModelError.type));
    });
  });

  describe('add3DModelTakeoffItems$', () => {
    it('should dispatch add3DModelTakeoffItemsSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'add3DModelTakeoffItems').and.returnValue(of(true));
      actions = hot('-a-|', { a: ModelsActions.addModelSuccess({ model: addmodel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.add3DModelTakeoffItemsSuccess({ isSuccess: true }),
      });
      expect(effects.add3DModelTakeoffItems).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit an error action when there has been error adding 3DModelTakeoffItems', () => {
      actions = hot('a', { a: ModelsActions.addModelSuccess({ model: addmodel }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'add3DModelTakeoffItems').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.add3DModelTakeoffItems.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.add3DModelTakeoffItemsError.type)
      );
    });
  });
  describe('modelsListUpdated$', () => {
    it('should dispatch loadColumnOptions on modelsLoaded', () => {
      const models: Model3D[] = [
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'model.png',
          status: '2',
          createdDate: '29/05/24',
          estimateId: 'estimateId',
          projectId: 'projectId',
          customerId: 'customerId',
          connectFileId: 'connectFileId',
        },
      ];
      actions = hot('-a-|', { a: ModelsActions.modelsLoaded({ models }) });
      const expected = hot('-a-|', {
        a: ModelsActions.loadColumnOptions({ estimateId: 'estimateId' }),
      });
      expect(effects.modelsListUpdated$).toBeObservable(expected);
    });
    it('should dispatch loadColumnOptions on add3DModelTakeoffItemsSuccess', () => {
      actions = hot('-a-|', { a: ModelsActions.add3DModelTakeoffItemsSuccess({ isSuccess: true }) });
      const expected = hot('-a-|', {
        a: ModelsActions.loadColumnOptions({ estimateId: 'estimateId' }),
      });
      expect(effects.modelsListUpdated$).toBeObservable(expected);
    });
    it('should dispatch loadColumnOptions on deleteModelSuccess', () => {
      actions = hot('-a-|', { a: ModelsActions.deleteModelSuccess({ modelId: 'modelId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.loadColumnOptions({ estimateId: 'estimateId' }),
      });
      expect(effects.modelsListUpdated$).toBeObservable(expected);
    });
  });

  describe('loadModelProperties$', () => {
    it('should dispatch modelsPropertiesLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const response = {
        items: [
          {
            idx: 0,
            name: 'Trimble Connect Identity Data',
            props: [
              {
                name: 'Family Name',
                type: 'string',
                format: 'date-time',
                nullable: false,
              },
              {
                name: 'Family Type',
                type: 'string',
                format: 'date-time',
                nullable: false,
              }
            ],
          },
        ],
        offset: 0,
        offsetNext: 0,
        total: 0,
        count: 0,
      };
      const serviceSpy = spyOn(serviceStub, 'loadModelProperties').and.returnValue(of(response));
      actions = hot('-a-|', {
        a: ModelsActions.loadModelProperties({ modelId: model.connectFileId }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.modelPropertiesLoaded({ properties: [
          { id: 'Family Name,Trimble Connect Identity Data', name: 'Family Name', setName: 'Trimble Connect Identity Data', type: 'string' }, 
          { id: 'Family Type,Trimble Connect Identity Data', name: 'Family Type', setName: 'Trimble Connect Identity Data', type: 'string' }
        ]
      }),
      });
      expect(effects.loadModelProperties$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadColumnOptions$', () => {
    it('should dispatch columnOptionsLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const columnOptions = {
        jobModelProperties: ['prop1,pset'],
        defaultVisibleColumns: ['prop1,pset'],
      };
      const serviceSpy = spyOn(serviceStub, 'loadColumnOptions').and.returnValue(of(columnOptions));
      actions = hot('-a-|', {
        a: ModelsActions.loadColumnOptions({ estimateId: 'estimateId' }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.columnOptionsLoaded({ columnOptions }),
      });
      expect(effects.loadColumnOptions$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
});
