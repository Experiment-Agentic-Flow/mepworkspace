import { Store } from '@ngrx/store';
import { getPropertiesForAdditionalPSet, ModelsService } from './models.service';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  AdditionalPsets,
  AddModelDetails,
  ConnectFileVersion,
  FileProcessingStatus,
  Model3D,
  PresentationLayersPsetProperties,
  ProductPsetProperties,
  PropertyInfo,
  PropertyType,
  ReferenceObjectPsetProperties,
  Update3DModelRequest,
  ValidFileProcessingFormats,
} from '@hcworkspace/livecount/models/model';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI, MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { signal } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('ModelsService', () => {
  const mockCustomerId = 'customer-123';
  const mockUserId = 'user-456';
  const mockEstimateId = 'estimate-789';
  const expectedAddGroupId = `${mockCustomerId}_${mockUserId}_${mockEstimateId}_ADD_MODEL`;
  const expectedDeleteGroupId = `${mockCustomerId}_${mockUserId}_${mockEstimateId}_DELETE_MODELS`;
  const sagaHubURI = { url: 'https://test-saga-hub', hubName: 'TestSagaHub' };
  const mockAuthenticateApi = { userId: signal(mockUserId) };
  const mockCustomerApi = { selectedCustomerId: signal(mockCustomerId) };
  const mockEstimatesApi = { selectedEstimateId: signal(mockEstimateId) };
  const models3DConfig = <any>{
    psetsURI: 'https://pset-test.uri.comlibs/',
  };

  const projectsConfig: ProjectsConfig = <any>{
    connectURI: 'https://connect-test.uri.com',
  };

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };
    TestBed.configureTestingModule({
      providers: [
        ModelsService,
        provideHttpClientTesting(),
        { provide: Store, useFactory: () => store },
        { provide: MODEL3D_QUANTITY_TAKEOFF_BASE_URI, useFactory: () => ({}) },
        { provide: MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI, useValue: sagaHubURI },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: CustomerApi, useValue: mockCustomerApi },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: ProjectsConfig, useFactory: () => projectsConfig },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ModelsService);
    expect(subject).toBeTruthy();
  });

  describe('getModels', () => {
    it('should return models', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      subject.loadModels('estimate-id', true).subscribe((models: Model3D[]) => {
        expect(models.length).toEqual(1);
      });
    });
  });

  describe('addModel', () => {
    it('should add Model and takeoff items', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      let model: AddModelDetails = {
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
      subject.addModel(model).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel`);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toMatchObject({
        id: 'id1',
        status: '1',
        connectFileId: 'connectFileId',
        versionId: '1',
        estimateId: 'estimateId',
        name: '3DModel1',
        groupProperties: ['Class,Tekla Common'],
        selectedItemTypes: ['other', 'beam', 'column'],
        activeProperties: [],
        thumbnailPath: 'mode1.png',
        createdDate: '21/06/23',
        notificationGroupId: expectedAddGroupId,
      });
    });
  });

  describe('getFileVersions', () => {
    it('should return file versions for a given fileId', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const fileId = 'test-file-id';
      const mockVersions: ConnectFileVersion[] = [
        { id: 'fv1', versionId: 'v1', revision: 1 },
        { id: 'fv2', versionId: 'v2', revision: 2 },
      ];

      subject.getFileVersions(fileId).subscribe((versions: ConnectFileVersion[]) => {
        expect(versions).toEqual(mockVersions);
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(`${projectsConfig.connectURI}/files/${fileId}/versions`);

      expect(request.request.method).toEqual('GET');
      request.flush(mockVersions);
    });
  });

  describe('deleteModels', () => {
    it('should delete multiple models with query parameters', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const jobId = 'jobID123';
      const modelIds = ['modelID1', 'modelID2', 'modelID3'];

      subject.deleteModels(jobId, modelIds).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);

      const request = httpTestingController.expectOne(
        (req) => req.url === `${model3DQuantityTakeoffURI}/Connect3DModel`
      );

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.params.getAll('modelIds')).toEqual(modelIds);
      expect(request.request.params.get('jobId')).toEqual(jobId);
      expect(request.request.params.get('groupId')).toEqual(expectedDeleteGroupId);
    });
  });

  describe('getAddModelsHub', () => {
    it('should return hub config with add models groupId appended to saga hub URL', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const hub = subject.getAddModelsHub();
      expect(hub.url).toBe(`${sagaHubURI.url}?groupId=${expectedAddGroupId}`);
      expect(hub.hubName).toBe(sagaHubURI.hubName);
    });
  });

  describe('getDeleteModelsHub', () => {
    it('should return hub config with delete models groupId appended to base URI', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const hub = subject.getDeleteModelsHub();
      expect(hub.url).toBe(`${model3DQuantityTakeoffURI}/deletemodelshub?groupId=${expectedDeleteGroupId}`);
      expect(hub.hubName).toBe('DeleteModelsHub');
    });
  });

  describe('add3DModelTakeoffItems', () => {
    it('should add 3DModelTakeoffItems', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      let model: AddModelDetails = {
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
      subject.addModel(model).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel`);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('addModelVersion', () => {
    it('should POST to Connect3DModel/{modelId}/version with correct body', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const details: AddModelVersionDetails = {
        modelId: 'existing-model-id',
        connectFileId: 'new-connect-file-id',
        versionId: 'new-version-id',
        name: 'updated_model.rvt',
        thumbnailPath: 'data:image/png;base64,abc123',
      };

      subject.addModelVersion(details).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/existing-model-id/version`
      );
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toMatchObject({
        connectFileId: 'new-connect-file-id',
        versionId: 'new-version-id',
        name: 'updated_model.rvt',
        thumbnailPath: 'data:image/png;base64,abc123',
        notificationGroupId: expectedAddGroupId,
      });
    });
  });

  describe('updateModels', () => {
    it('should call the update Models PATCH API with an UpdateModelRequestCollection object and Base Url should be appended with "/Connect3DModel/3DModel"', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '1',
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
        {
          id: '2',
          fieldName: 'status',
          updatedValue: 'active',
        },
      ];

      subject.updateModels(update3DModelRequests).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel/3DModel`);

      expect(request.request.method).toEqual('PATCH');
      // Verify the request body is now wrapped in an UpdateModelRequestCollection object
      expect(request.request.body).toEqual({
        updates: update3DModelRequests,
      });
    });
  });

  describe('updateModelVersionField', () => {
    it('should call the update version PATCH API and return full ModelVersionConfig', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'model123',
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

      subject.updateModelVersionField(updateRequest).subscribe((result) => {
        expect(result).toEqual(mockVersionView);
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/${updateRequest.modelId}/version`
      );

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.body).toEqual({
        fieldName: updateRequest.fieldName,
        updatedValue: updateRequest.updatedValue,
        versionNumber: updateRequest.versionNumber,
      });
      request.flush(mockVersionView);
    });

    it('should return backend-generated versionText when user clears field', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'model123',
        fieldName: 'versionText',
        updatedValue: '',
        versionNumber: 2,
      };
      // Backend applies VersionText ?? $"v{N}" default
      const mockVersionView = {
        versionNumber: 2,
        connectFileId: 'cf-2',
        connectVersionId: 'cv-2',
        name: 'Model Name',
        versionText: 'v2',
        uploadedAt: '2024-01-01',
      };

      subject.updateModelVersionField(updateRequest).subscribe((result) => {
        expect(result.versionText).toBe('v2');
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/${updateRequest.modelId}/version`
      );

      request.flush(mockVersionView);
    });

    it('should propagate HTTP error when server returns 400 for invalid request', (done) => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'model123',
        fieldName: 'invalidField',
        updatedValue: 'value',
        versionNumber: 1,
      };

      subject.updateModelVersionField(updateRequest).subscribe({
        next: () => fail('Should have failed with 400 error'),
        error: (error) => {
          expect(error.status).toBe(400);
          done();
        },
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/${updateRequest.modelId}/version`
      );

      request.flush('Invalid field name', { status: 400, statusText: 'Bad Request' });
    });

    it('should propagate HTTP 404 when model or version is not found', (done) => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'non-existent-model',
        fieldName: 'versionText',
        updatedValue: 'v10',
        versionNumber: 99,
      };

      subject.updateModelVersionField(updateRequest).subscribe({
        next: () => fail('Should have failed with 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
          done();
        },
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/${updateRequest.modelId}/version`
      );

      request.flush('Model not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('loadConnectFileThumbnail', () => {
    it('should fetch the thumbnail blob when given a fileId and versionId', async () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const projectsConfig = TestBed.inject(ProjectsConfig);
      projectsConfig.connectURI = 'https://connect.example.com';

      const mockBlob = new Blob(['image data'], { type: 'image/png' });
      const originalFetch = window.fetch;
      const fetchMock = jest.fn().mockResolvedValue({
        blob: () => Promise.resolve(mockBlob),
      } as Response);
      window.fetch = fetchMock;

      const fileId = 'file-123';
      const versionId = 'version-456';
      const thumbnailUrl = 'https://cdn.example.com/thumbnail.png';

      const resultPromise = subject.loadConnectFileThumbnail(fileId, versionId);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        `${projectsConfig.connectURI}/files/${fileId}?versionId=${versionId}`
      );
      expect(req.request.method).toEqual('GET');
      req.flush({ thumbnailUrl: [thumbnailUrl] });

      const result = await resultPromise;
      expect(result).toEqual(mockBlob);
      expect(fetchMock).toHaveBeenCalledWith(thumbnailUrl);
      window.fetch = originalFetch;
    });
  });

  describe('getFileProcessingStatus', () => {
    it('should return FileProcessingStatus with mapped fileId and status', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const projectsConfig = TestBed.inject(ProjectsConfig);
      projectsConfig.connectURI = 'https://connect.example.com';

      const fileId = 'file-123';
      const versionId = 'version-456';
      const format: ValidFileProcessingFormats = 'thumbnail';

      let result: FileProcessingStatus | undefined;
      subject.getFileProcessingStatus(fileId, versionId, format).subscribe((status) => {
        result = status;
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        `${projectsConfig.connectURI}/files/${fileId}/status?versionId=${versionId}&format=${format}`
      );
      expect(req.request.method).toEqual('GET');
      req.flush({ status: 100 });

      expect(result).toEqual({ fileId, status: 100 });
    });
  });

  describe('getFileVersions', () => {
    it('should return an array of ConnectFileVersion for the given fileId', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const projectsConfig = TestBed.inject(ProjectsConfig);
      projectsConfig.connectURI = 'https://connect.example.com';

      const fileId = 'file-123';
      const mockVersions: ConnectFileVersion[] = [
        { id: fileId, versionId: 'v1', name: 'model-v1.rvt', revision: 2 },
        { id: fileId, versionId: 'v2', name: 'model-v2.rvt', revision: 1 },
      ];

      let result: ConnectFileVersion[] | undefined;
      subject.getFileVersions(fileId).subscribe((versions) => {
        result = versions;
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(`${projectsConfig.connectURI}/files/${fileId}/versions`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockVersions);

      expect(result).toEqual(mockVersions);
    });
  });
});

describe(getPropertiesForAdditionalPSet.name, () => {
  const mapFn = (name: string, setName: string): PropertyInfo => {
    return {
      id: `${name},${setName}`,
      name,
      setName,
      type: PropertyType.StringValue,
    };
  };

  it('should return the expected properties when reference object is passed as setname', () => {
    const setName = AdditionalPsets.ReferenceObject;
    const expectedValue: PropertyInfo[] = [
      ReferenceObjectPsetProperties.FileFormat,
      ReferenceObjectPsetProperties.CommonType,
      ReferenceObjectPsetProperties.GuidIFC,
      ReferenceObjectPsetProperties.GuidMS,
    ].map((name) => mapFn(name, setName));

    const result = getPropertiesForAdditionalPSet(setName);

    expect(result).toEqual(expectedValue);
  });

  it('should return the expected properties when Product is passed as setname', () => {
    const setName = AdditionalPsets.Product;
    const expectedValue: PropertyInfo[] = [
      ProductPsetProperties.ProductName,
      ProductPsetProperties.ProductDescription,
      ProductPsetProperties.ProductObjectType,
      ProductPsetProperties.OwningUser,
      ProductPsetProperties.CreationDate,
      ProductPsetProperties.LastModifiedDate,
      ProductPsetProperties.ChangeAction,
      ProductPsetProperties.State,
      ProductPsetProperties.Application,
    ].map((name) => mapFn(name, setName));

    const result = getPropertiesForAdditionalPSet(setName);

    expect(result).toEqual(expectedValue);
  });

  it('should return the expected properties when PresentationLayer is passed as setname', () => {
    const setName = AdditionalPsets.PresentationLayers;
    const expectedValue: PropertyInfo[] = [PresentationLayersPsetProperties.Layer].map((name) => mapFn(name, setName));

    const result = getPropertiesForAdditionalPSet(setName);

    expect(result).toEqual(expectedValue);
  });
});
