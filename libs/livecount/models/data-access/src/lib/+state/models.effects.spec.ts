import { TestBed } from '@angular/core/testing';
import { AddModelDetails, AddModelVersionDetails, Model3D } from '@hcworkspace/livecount/models/model';
import { ApplicationSettingsGroupService } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { CustomerApi, LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { ModelsService } from '../services/models.service';
import * as ModelsActions from './models.actions';
import { ModelsEffects, ngrxSignalr } from './models.effects';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { signal } from '@angular/core';
import { DeleteModelsStatus } from '../models/delete-models-status.model';

describe(ModelsEffects.name, () => {
  let actions$: ReplaySubject<any>;
  let service: ModelsService;
  let applicationSettingsGroupService: ApplicationSettingsGroupService;
  let licenseApi: LicenseApi;
  let model: Model3D = {
    id: 'id1',
    estimateId: 'estimateId',
    customerId: 'customerId',
    status: '1',
    groupingDefinition: [],
    selectedItemTypes: [],
    activeProperties: [],
    activeVersion: {
      connectVersionId: '1',
      connectFileId: 'connectFileId',
      name: '3DModel1',
      versionNumber: 1,
      isModelConverted: false,
      uploadedAt: '21/06/23',
      thumbnailPath: 'mode1.png',
    },
    versions: [],
  };
  let addModel: AddModelDetails = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    customerId: 'customerId',
    connectFileId: 'connectFileId',
    versionId: '1',
    selectedItemTypes: ['other', 'beam', 'column'],
    groupingDefinition: ['Class,Tekla Common'],
    activeProperties: [],
  };
  const applicationId = 'test-application-id';
  const customerId = 'customerId';
  const licenseApi$ = new BehaviorSubject(customerId);

  beforeEach(() => {
    actions$ = new ReplaySubject<any>(1);
    service = MockService(ModelsService);
    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);
    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return licenseApi$;
      },
    });

    const estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimateId'),
    });
    const authenticateApi = MockService(AuthenticateApi, {
      userId: signal('userId'),
    });
    const customerApi = MockService(CustomerApi, {
      selectedCustomerId: signal('customerId'),
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions$),
        { provide: ModelsService, useFactory: () => service },
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupService },
        { provide: LicenseApi, useValue: licenseApi },
        { provide: ENVIRONMENT_APPLICATION_ID, useValue: applicationId },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: CustomerApi, useFactory: () => customerApi },
        { provide: MODEL3D_QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'model3dQuantityTakeoffBaseURI' },
      ],
    });
  });

  describe('loadModels$', () => {
    it('should dispatch modelsLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelList: Model3D[] = [
        {
          id: 'modelID',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ];
      const serviceSpy = jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL })
      );
      const expected = ModelsActions.modelsLoaded({ models: modelList });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL })
      );

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(throwError('test-error'));

      const subject = TestBed.inject(ModelsEffects);
      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess with isSuccess=true when response is not null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: false,
        },
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      actions$.next(ModelsActions.addModel({ model: addModel }));
      const expected = ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(emits.length).toBe(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch addModelSuccess and updateModelConversionInProgress when model is already converted', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: true,
        },
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      actions$.next(ModelsActions.addModel({ model: addModel }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);

        // After receiving both actions, verify
        if (emits.length === 2) {
          expect(emits[0]).toEqual(ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse }));
          expect(emits[1]).toEqual(ModelsActions.updateModelConversionInProgress({ percentage: undefined }));
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          done();
        }
      });
    });

    it('should dispatch addModelSuccess with isSuccess=false when response is null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(null));
      actions$.next(ModelsActions.addModel({ model: addModel }));
      const expected = ModelsActions.addModelSuccess({ isSuccess: false, model: null });
      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(emits.length).toBe(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions$.next(ModelsActions.addModel({ model: addModel }));

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'addModel').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.add3DModelAndTakeoffItems$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelError.type)
      );
    });
  });

  describe('deleteModels$', () => {
    it('should emit NO_ACTION when deleteModels is called', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelIds = ['model1', 'model2'];
      jest.spyOn(serviceStub, 'deleteModels').mockReturnValue(of(undefined));

      const effects = TestBed.inject(ModelsEffects);
      const emits = [];
      effects.deleteModels$.subscribe((result) => {
        emits.push(result);
      });

      actions$.next(ModelsActions.deleteModels({ modelIds }));

      expect(emits[0]).toEqual({ type: 'NO_ACTION' });
    });

    it('should emit deleteModelsFailure when deleteModels fails', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelIds = ['model1', 'model2'];
      jest.spyOn(serviceStub, 'deleteModels').mockReturnValue(throwError('delete-error'));

      const effects = TestBed.inject(ModelsEffects);
      const emits = [];
      effects.deleteModels$.subscribe((result) => {
        emits.push(result);
      });

      actions$.next(ModelsActions.deleteModels({ modelIds }));

      expect(emits[0]).toEqual(ModelsActions.deleteModelsFailure({ error: 'delete-error' }));
    });
  });

  describe('createDeleteModelsConnection$', () => {
    it('should dispatch createSignalRHub action when createDeleteModelsSignalRConnection action is dispatched', () => {
      // Arrange
      const expectedGroupId = 'customerId_userId_estimateId_DELETE_MODELS';
      const expectedHubUrl = `model3dQuantityTakeoffBaseURI/deletemodelshub?groupId=${expectedGroupId}`;
      const effects = TestBed.inject(ModelsEffects);

      // Act
      actions$.next(ModelsActions.createDeleteModelsSignalRConnection());

      // Assert
      effects.createDeleteModelsConnection$.subscribe((result) => {
        expect(result.type).toContain('createHub');
        expect(result.url).toBe(expectedHubUrl);
        expect(result.hubName).toBe('DeleteModelsHub');
        expect(result.automaticReconnect).toBe(true);
      });
    });
  });

  describe('listenToDeleteModelsEvents$', () => {
    it('should emit deleteModelsSuccess action when DeleteModelsSuccess event is received', () => {
      // Arrange
      const modelIds = ['model1', 'model2'];
      const hub = {
        hubName: 'DeleteModelsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === DeleteModelsStatus.DeleteModelsSuccess) {
          return of(modelIds);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteModelsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits[0]).toEqual(ModelsActions.deleteModelsSuccess({ modelIds }));
    });

    it('should emit deleteModelsFailure action when DeleteModelsFailure event is received', () => {
      // Arrange
      const error = 'Failed to delete models';
      const hub = {
        hubName: 'DeleteModelsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === DeleteModelsStatus.DeleteModelsFailure) {
          return of(error);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteModelsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits[0]).toEqual(ModelsActions.deleteModelsFailure({ error }));
    });
  });

  describe('disconnectDeleteModels$', () => {
    it('should dispatch stopSignalRHub action when disconnectDeleteModelsSignalR is dispatched', () => {
      // Arrange
      const expectedGroupId = 'customerId_userId_estimateId_DELETE_MODELS';
      const expectedHub = {
        url: `model3dQuantityTakeoffBaseURI/deletemodelshub?groupId=${expectedGroupId}`,
        hubName: 'DeleteModelsHub',
      };
      const expected = ngrxSignalr.stopSignalRHub(expectedHub);
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.disconnectDeleteModels$.subscribe((result) => {
        emits.push(result);
      });
      actions$.next(ModelsActions.disconnectDeleteModelsSignalR());

      // Assert
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('addModelVersion$', () => {
    const versionDetails: AddModelVersionDetails = {
      modelId: 'existing-model-id',
      connectFileId: 'new-connect-file-id',
      versionId: 'new-version-id',
      name: 'updated_model.rvt',
      thumbnailPath: 'data:image/png;base64,abc123',
    };

    it('should dispatch addModelVersionSuccess when service returns a response', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelVersionResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          versionNumber: 2,
          isModelConverted: false,
        },
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(of(addModelVersionResponse));
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));
      const expected = ModelsActions.addModelVersionSuccess({ model: addModelVersionResponse });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.addModelVersion$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(emits.length).toBe(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch addModelVersionSuccess and updateModelConversionInProgress when model is already converted', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelVersionResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          versionNumber: 2,
          isModelConverted: true,
        },
      };
      jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(of(addModelVersionResponse));
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.addModelVersion$.subscribe((result) => {
        emits.push(result);

        if (emits.length === 2) {
          expect(emits[0]).toEqual(ModelsActions.addModelVersionSuccess({ model: addModelVersionResponse }));
          expect(emits[1]).toEqual(ModelsActions.updateModelConversionInProgress({ percentage: undefined }));
          done();
        }
      });
    });

    it('should dispatch addModelVersionError when service throws an error', () => {
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(throwError('version-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.addModelVersion$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelVersionError.type)
      );
    });
  });

  describe('updateModel$', () => {
    it('should dispatch updateModelSuccess when updateModel endPoint returns true ', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'updateModels').mockReturnValue(of(true));
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );
      const expected = ModelsActions.updateModelsSuccess({
        update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
      });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModels$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateModelsError when updateModel endPoint returns false', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'updateModels').mockReturnValue(of(false));
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );
      const expected = ModelsActions.updateModelsError({
        error: 'Update models request returned false',
      });

      const emits: any[] = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModels$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error updating model', () => {
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );
      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModels').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.updateModels$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelsError.type);
      });
    });

    it('should return undefined when updateModel endPoint returns false', () => {
      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModels').mockReturnValue(of(false));
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(
        ModelsActions.updateModelsError({
          error: 'Update models request returned false',
        })
      );
    });
  });

  describe('reloadModelsOnConversionFailure$', () => {
    it('should dispatch loadModels on handleModelConversionFailure', () => {
      actions$.next(ModelsActions.handleModelConversionFailure({ jobModelId: 'model-123' }));

      const effects = TestBed.inject(ModelsEffects);
      const emits = [];
      effects.reloadModelsOnConversionFailure$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits.length).toBe(1);
      expect(emits[0].type).toEqual(ModelsActions.loadModels.type);
      expect(emits[0].estimateId).toBe('estimateId');
      expect(emits[0].includeFileDownloadURL).toBe(false);
    });
  });

  describe('updateModelVersionField$', () => {
    it('should dispatch updateModelVersionFieldSuccess when service returns true', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const request = {
        modelId: '1',
        fieldName: 'name',
        updatedValue: 'Updated Model Name',
        versionNumber: 1,
      };
      const serviceSpy = jest.spyOn(serviceStub, 'updateModelVersion').mockReturnValue(of(true));

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const expected = ModelsActions.updateModelFieldSuccess({ request });

      const emits: any[] = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModelVersionField$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(request);
    });

    it('should dispatch updateModelVersionFieldError when service returns false', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const request = {
        modelId: '1',
        fieldName: 'versionText',
        updatedValue: 'v2',
        versionNumber: 1,
      };
      jest.spyOn(serviceStub, 'updateModelVersion').mockReturnValue(of(false));

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const expected = ModelsActions.updateModelFieldError({
        error: 'Update model active version request returned false',
      });

      const emits: any[] = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModelVersionField$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
    });

    it('should emit an error action when there has been error updating model active version field', () => {
      const request = {
        modelId: '1',
        fieldName: 'name',
        updatedValue: 'Updated Name',
        versionNumber: 1,
      };

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModelVersion').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.updateModelVersionField$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelFieldError.type);
      });
    });
  });
});
