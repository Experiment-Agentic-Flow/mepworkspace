import { Store } from '@ngrx/store';
import { getPropertiesForAdditionalPSet, ModelsService } from './models.service';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Models3DConfig } from '../config/models.config';
import { AdditionalPsets, AddModelDetails, Model3D, PresentationLayersPsetProperties, ProductPsetProperties, PropertyInfo, PropertyType, ReferenceObjectPsetProperties, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('ModelsService', () => {
  const models3DConfig: Models3DConfig = <any>{
    psetsURI: 'https://pset-test.uri.comlibs/',
  };

   const modelsOrchestratorApi = MockService(ModelsOrchestratorApi, {
      transactionIdSignal: signal(''),
      notificationGroupIdSignal: signal(''),
      createHubConnection: jest.fn(),
      disconnectHub: jest.fn(),
    });

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ModelsService,
        { provide: Store, useFactory: () => store },
        { provide: Models3DConfig, useFactory: () => models3DConfig },
        { provide: MODEL3D_QUANTITY_TAKEOFF_BASE_URI, useFactory: () => ({}) },
        { provide: ModelsOrchestratorApi, useValue: modelsOrchestratorApi },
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
        notificationGroupId: '',
        transactionId: '',
      });
    });
  });

  describe('loadConnectFileThumbnail()', () => {
    it('should load file thumbnail from Trimble Connect', fakeAsync(() => {
      const okResponse = { status: 200, statusText: 'OK', blob: jest.fn() };
      const fetchMock = jest.fn().mockResolvedValue(okResponse as any);
      window.fetch = fetchMock;

      const fileId = 'file-Id';
      const mockFile = {
        id: fileId,
        version: '1.0',
        thumbnailUrl: ['thumbnail-url'],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ModelsService = TestBed.inject(ModelsService);

      subject.loadConnectFileThumbnail(fileId);

      const req = httpTestingController.expectOne(`${models3DConfig.connectURI}/files/${fileId}?tokenThumburl=true`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${models3DConfig.connectURI}/files/${fileId}?tokenThumburl=true`);

      req.flush(mockFile);

      tick();

      expect(window.fetch).toHaveBeenCalledExactlyOnceWith('thumbnail-url');
      expect(okResponse.blob).toHaveBeenCalled();
    }));
  });

  describe('deleteModels', () => {
  it('should delete multiple models with query parameters', () => {
    const subject: ModelsService = TestBed.inject(ModelsService);
    const jobId = 'jobID123';
    const groupId = 'groupID456';
    const modelIds = ['modelID1', 'modelID2', 'modelID3'];

    subject.deleteModels(jobId, groupId, modelIds).subscribe();

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
    
    const request = httpTestingController.expectOne(
      (req) => req.url === `${model3DQuantityTakeoffURI}/Connect3DModel`
    );
    
    expect(request.request.method).toEqual('DELETE');
    expect(request.request.params.getAll('modelIds')).toEqual(modelIds);
    expect(request.request.params.get('jobId')).toEqual(jobId);
    expect(request.request.params.get('groupId')).toEqual(groupId);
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
        updates: update3DModelRequests
      });
    });
  });

  describe('updateModelActiveVersion', () => {
    it('should call the update active version PATCH API with correct request body and URL', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'model123',
        fieldName: 'name',
        updatedValue: 'Updated Model Name',
        versionNumber: 1,
      };

      subject.updateModelActiveVersion(updateRequest).subscribe();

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
    });

    it('should propagate HTTP error when server returns 400 for invalid request', (done) => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      const updateRequest = {
        modelId: 'model123',
        fieldName: 'invalidField',
        updatedValue: 'value',
        versionNumber: 1,
      };

      subject.updateModelActiveVersion(updateRequest).subscribe({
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
