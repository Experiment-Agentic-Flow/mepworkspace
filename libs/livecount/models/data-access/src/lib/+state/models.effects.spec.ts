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
import { AddModelDetails, Model3D } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from './models.facade';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  let modelsFacade: ModelsFacade;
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
    groupProperties: [],
    itemTypes: [],
    modelProperties: [],
    versionId: '1',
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
    modelProperties: ['Class,Tekla Common', 'Weight,Tekla Quantity'],
    groupProperties: ['Class,Tekla Common'],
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
          groupProperties: [],
          itemTypes: [],
          modelProperties: [],
          versionId: '1',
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
      const modelList: Model3D[] = [
        {
          id: 'modelID',
          estimateId: '',
          connectFileId: '',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupProperties: [],
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ];
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(of(modelList));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ estimateId: 'estimateId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.modelsLoaded({ models: modelList }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      actions = hot('a', { a: ModelsActions.loadModels({ estimateId: 'estimateId' }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'loadModels').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const psetResponse: TC.PSetResponse = <any>{
        link: 'modelId',
      };
      const serviceSpy = spyOn(serviceStub, 'addModelAndTakeoffItems').and.returnValue(of(true));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addmodel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess({ isSuccess: true }),
      });
      expect(effects.add3DModelAndTakeoffItems$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions = hot('a', { a: ModelsActions.addModel({ model: addmodel }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addModelAndTakeoffItems').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.add3DModelAndTakeoffItems$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelError.type)
      );
    });
  });

  //TODO: to be implemented
  // describe('updateModel$', () => {
  //   it('should dispatch updateModelSuccess', () => {
  //     const serviceStub = TestBed.inject(ModelsService);
  //     const psetResponse: TC.PSetResponse = <any>{
  //       link: 'modelId',
  //     };
  //     const serviceResponse: TC.ServiceResponse<TC.PSetResponse> = <any>{
  //       data: psetResponse,
  //       response: <any>{ ok: true, status: 200, statusText: 'OK' },
  //     };
  //     const serviceSpy = spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(of(serviceResponse));
  //     actions = hot('-a-|', { a: ModelsActions.updateModel({ model }) });
  //     const expected = hot('-a-|', {
  //       a: ModelsActions.updateModelSuccess({ model }),
  //     });
  //     expect(effects.updateModel$).toBeObservable(expected);
  //     expect(serviceSpy).toHaveBeenCalledTimes(1);
  //   });

  //   it('should emit an error action when there has been error updating model', () => {
  //     actions = hot('a', { a: ModelsActions.updateModel({ model }) });

  //     const serviceStub = TestBed.inject(ModelsService);
  //     spyOn(serviceStub, 'addOrUpdateModel').and.returnValue(throwError('test-error'));

  //     const subject: ModelsEffects = TestBed.inject(ModelsEffects);

  //     subject.updateModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.updateModelError.type));
  //   });
  // });

  describe('deleteModel$', () => {
    it('should dispatch deleteModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'deleteModel').and.returnValue(of(true));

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

  describe('modelsListUpdated$', () => {
    it('should dispatch loadColumnOptions on modelsLoaded', () => {
      const models: Model3D[] = [
        {
          id: 'modelID',
          estimateId: '',
          connectFileId: '',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupProperties: [],
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ];
      actions = hot('-a-|', { a: ModelsActions.modelsLoaded({ models }) });
      const expected = hot('-a-|', {
        a: ModelsActions.loadColumnOptions({ estimateId: 'estimateId' }),
      });
      expect(effects.modelsListUpdated$).toBeObservable(expected);
    });
    it('should dispatch loadColumnOptions on addModelSuccess', () => {
      actions = hot('-a-|', { a: ModelsActions.addModelSuccess({ isSuccess: true }) });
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
            name: 'pset',
            props: [
              {
                name: 'prop1',
                type: 'lengthMeasure',
                format: 'date-time',
                nullable: false,
              },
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
        a: ModelsActions.modelPropertiesLoaded({ properties: ['prop1,pset'] }),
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
