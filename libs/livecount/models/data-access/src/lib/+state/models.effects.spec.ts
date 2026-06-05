import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AddModelDetails, AddModelVersionDetails, ConnectFileVersion, Model3D } from '@hcworkspace/livecount/models/model';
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
    jest.spyOn(service, 'getDeleteModelsHub').mockReturnValue({
      url: 'model3dQuantityTakeoffBaseURI/deletemodelshub?groupId=customerId_userId_estimateId_DELETE_MODELS',
      hubName: 'DeleteModelsHub',
    });
    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);
    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return licenseApi$;
      },
    });

    const estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimateId'),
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
        { provide: CustomerApi, useFactory: () => customerApi },
      ],
    });
  });

  describe('loadModels$', () => {
    it('should dispatch modelsLoaded and checkVersionAvailability when models are returned', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const tcVersions: ConnectFileVersion[] = [
        { id: 'fv1', versionId: 'v1', revision: 1 },
        { id: 'fv2', versionId: 'v2', revision: 2 },
      ];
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
            connectFileId: 'connectFileId1',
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
      const getFileVersionsSpy = jest.spyOn(serviceStub, 'getFileVersions').mockReturnValue(of(tcVersions));
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL, checkNewVersionAvailability: true })
      );

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(ModelsActions.modelsLoaded({ models: modelList }));
      expect(emits[1]).toEqual(
        ModelsActions.checkVersionAvailability({
          fileVersions: [{ modelId: 'modelID', tcVersions }],
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(getFileVersionsSpy).toHaveBeenCalledWith('connectFileId1');
    });

    it('should dispatch modelsLoaded and checkVersionAvailability with empty fileVersions when no models', () => {
      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of([]));

      actions$.next(ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(ModelsActions.modelsLoaded({ models: [] }));
      expect(emits[1]).toEqual(ModelsActions.checkVersionAvailability({ fileVersions: [] }));
    });

    it('should use lowest version connectFileId when model has versions array', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const tcVersions: ConnectFileVersion[] = [{ id: 'fv1', versionId: 'v1', revision: 1 }];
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
            connectVersionId: '3',
            connectFileId: 'activeConnectFileId',
            name: 'Active Version',
            versionNumber: 3,
            isModelConverted: true,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [
            {
              connectVersionId: '3',
              connectFileId: 'highConnectFileId',
              name: 'Version 3',
              versionNumber: 3,
              isModelConverted: true,
              uploadedAt: '',
            },
            {
              connectVersionId: '1',
              connectFileId: 'lowestConnectFileId',
              name: 'Version 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '',
            },
            {
              connectVersionId: '2',
              connectFileId: 'midConnectFileId',
              name: 'Version 2',
              versionNumber: 2,
              isModelConverted: true,
              uploadedAt: '',
            },
          ],
        },
      ];
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      const getFileVersionsSpy = jest.spyOn(serviceStub, 'getFileVersions').mockReturnValue(of(tcVersions));

      actions$.next(ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(getFileVersionsSpy).toHaveBeenCalledWith('lowestConnectFileId');
    });

    it('should filter out null results when getFileVersions fails for some models', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const tcVersions: ConnectFileVersion[] = [
        { id: 'fv1', versionId: 'v1', revision: 1 },
        { id: 'fv2', versionId: 'v2', revision: 2 },
      ];
      const modelList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: 'cf1',
            name: 'Model 1',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
        {
          id: 'model2',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '2',
            connectFileId: 'cf2',
            name: 'Model 2',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ];
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      jest.spyOn(serviceStub, 'getFileVersions').mockImplementation((fileId: string) => {
        if (fileId === 'cf1') return of(tcVersions);
        return throwError('version-check-error');
      });

      actions$.next(ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(ModelsActions.modelsLoaded({ models: modelList }));
      expect(emits[1]).toEqual(
        ModelsActions.checkVersionAvailability({
          fileVersions: [{ modelId: 'model1', tcVersions }],
        })
      );
    });

    it('should dispatch only modelsLoaded when checkNewVersionAvailability is false', () => {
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
            connectFileId: 'connectFileId1',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ];
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      const getFileVersionsSpy = jest.spyOn(serviceStub, 'getFileVersions');

      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: false })
      );

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(ModelsActions.modelsLoaded({ models: modelList }));
      expect(emits.length).toBe(1);
      expect(getFileVersionsSpy).not.toHaveBeenCalled();
    });

    it('should filter out models with only one TC version', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const singleVersion: ConnectFileVersion[] = [{ id: 'fv1', versionId: 'v1', revision: 1 }];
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
            connectFileId: 'connectFileId1',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ];
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      jest.spyOn(serviceStub, 'getFileVersions').mockReturnValue(of(singleVersion));

      actions$.next(ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(ModelsActions.modelsLoaded({ models: modelList }));
      expect(emits[1]).toEqual(
        ModelsActions.checkVersionAvailability({ fileVersions: [] })
      );
    });

    it('should emit an error action when there has been error retrieving models', () => {
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL, checkNewVersionAvailability: true })
      );

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(throwError('test-error'));

      const subject = TestBed.inject(ModelsEffects);
      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess with isSuccess=true when response is not null', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: false,
        },
      };
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModel({ model: addModel }));
      
      const expected = ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse });

      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        expect(result).toEqual(expected);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should dispatch addModelSuccess and updateModelConversionInProgress when model is already converted', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: true,
        },
      };
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModel({ model: addModel }));

      const emits = [];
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

    it('should dispatch addModelSuccess with isSuccess=false when response is null', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(null));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModel({ model: addModel }));
      
      const expected = ModelsActions.addModelSuccess({ isSuccess: false, model: null });

      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        expect(result).toEqual(expected);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should emit an error action when there has been error adding model', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      jest.spyOn(serviceStub, 'addModel').mockReturnValue(throwError('test-error'));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModel({ model: addModel }));

      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.addModelError.type);
        done();
      });
    });

    it('should emit an error action when FileReader fails to convert blob', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(model));
      
      // Mock FileReader to simulate error
      const originalFileReader = global.FileReader;
      (global as any).FileReader = class MockFileReader {
        readAsDataURL() {
          setTimeout(() => {
            if (this.onerror) {
              this.onerror(new ProgressEvent('error'));
            }
          }, 0);
        }
        onloadend: any;
        onerror: any;
        result: any;
      };

      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModel({ model: addModel }));

      effects.add3DModelAndTakeoffItems$.subscribe({
        next: (result) => {
          expect(result.type).toEqual(ModelsActions.addModelError.type);
          global.FileReader = originalFileReader;
          done();
        },
        error: () => {
          global.FileReader = originalFileReader;
          done();
        },
      });
    });

    it('should retrieve estimateId and customerId from APIs and pass them to addModel', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: false,
        },
      };
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      
      const effects = TestBed.inject(ModelsEffects);
      // addModel with model that doesn't have estimateId/customerId
      const modelWithoutIds: AddModelDetails = {
        ...addModel,
        estimateId: undefined,
        customerId: undefined,
      };
      actions$.next(ModelsActions.addModel({ model: modelWithoutIds }));

      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        // Verify that addModel was called with estimateId and customerId from APIs
        expect(serviceSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            estimateId: 'estimateId', // From EstimatesApi mock
            customerId: 'customerId', // From CustomerApi mock
          })
        );
        done();
      });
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

    it('should dispatch addModelVersionSuccess when service returns a response', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      const addModelVersionResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          versionNumber: 2,
          isModelConverted: false,
        },
      };
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      const serviceSpy = jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(of(addModelVersionResponse));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));
      
      const expected = ModelsActions.addModelVersionSuccess({ model: addModelVersionResponse });

      effects.addModelVersion$.subscribe((result) => {
        expect(result).toEqual(expected);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should dispatch addModelVersionSuccess and updateModelConversionInProgress when model is already converted', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      const addModelVersionResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          versionNumber: 2,
          isModelConverted: true,
        },
      };
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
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

    it('should dispatch addModelVersionError when service throws an error', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(throwError('version-error'));
      
      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));

      effects.addModelVersion$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.addModelVersionError.type);
        done();
      });
    });

    it('should emit an error action when FileReader fails to convert blob for version', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const thumbnailBlob = new Blob(['fake-image'], { type: 'image/png' });
      
      jest.spyOn(serviceStub, 'loadConnectFileThumbnail').mockReturnValue(Promise.resolve(thumbnailBlob));
      jest.spyOn(serviceStub, 'addModelVersion').mockReturnValue(of(model));
      
      // Mock FileReader to simulate error
      const originalFileReader = global.FileReader;
      (global as any).FileReader = class MockFileReader {
        readAsDataURL() {
          setTimeout(() => {
            if (this.onerror) {
              this.onerror(new ProgressEvent('error'));
            }
          }, 0);
        }
        onloadend: any;
        onerror: any;
        result: any;
      };

      const effects = TestBed.inject(ModelsEffects);
      actions$.next(ModelsActions.addModelVersion({ details: versionDetails }));

      effects.addModelVersion$.subscribe({
        next: (result) => {
          expect(result.type).toEqual(ModelsActions.addModelVersionError.type);
          global.FileReader = originalFileReader;
          done();
        },
        error: () => {
          global.FileReader = originalFileReader;
          done();
        },
      });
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
      expect(emits[0].checkNewVersionAvailability).toBe(false);
    });
  });

  describe('updateModelVersionField$', () => {
    it('should dispatch updateModelVersionFieldSuccess when service returns ModelVersionConfig', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const request = {
        modelId: 'model-1',
        fieldName: 'name',
        updatedValue: 'Updated Model Name',
        versionNumber: 1,
      };
      const mockVersionView = {
        versionNumber: 1,
        connectFileId: 'cf-1',
        connectVersionId: 'cv-1',
        name: 'Updated Model Name',
        versionText: 'v1',
        uploadedAt: '2024-01-01',
      };
      const serviceSpy = jest.spyOn(serviceStub, 'updateModelVersionField').mockReturnValue(of(mockVersionView));

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const expected = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version: mockVersionView });

      const emits: any[] = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModelVersionField$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(request);
    });

    it('should dispatch updateModelVersionFieldSuccess with backend-generated versionText when cleared', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const request = {
        modelId: 'model-1',
        fieldName: 'versionText',
        updatedValue: '',
        versionNumber: 2,
      };
      // Backend returns v{N} default when versionText is empty
      const mockVersionView = {
        versionNumber: 2,
        connectFileId: 'cf-2',
        connectVersionId: 'cv-2',
        name: 'Model Name',
        versionText: 'v2',
        uploadedAt: '2024-01-01',
      };
      jest.spyOn(serviceStub, 'updateModelVersionField').mockReturnValue(of(mockVersionView));

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];
      effects.updateModelVersionField$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0].type).toEqual(ModelsActions.updateModelVersionFieldSuccess.type);
      expect(emits[0].version.versionText).toBe('v2');
    });

    it('should emit an error action when there has been error updating model version field', () => {
      const request = {
        modelId: 'model-1',
        fieldName: 'name',
        updatedValue: 'Updated Name',
        versionNumber: 1,
      };

      actions$.next(ModelsActions.updateModelVersionField({ request }));

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModelVersionField').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.updateModelVersionField$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelVersionFieldError.type);
      });
    });
  });
});
