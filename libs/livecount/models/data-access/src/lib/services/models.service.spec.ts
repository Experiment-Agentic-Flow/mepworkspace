import { Store } from '@ngrx/store';
import { getPropertiesForAdditionalPSet, getQuantityFields, ModelsService } from './models.service';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Models3DConfig } from '../config/models.config';
import { AdditionalPsets, AddModelDetails, Model3D, PresentationLayersPsetProperties, ProductPsetProperties, PropertyInfo, QuantityField, ReferenceObjectPsetProperties, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { TRIMBLE_MODEL_API_URI } from '@hcworkspace/shared/platform/tokens';

jest.mock('@hcworkspace/livecount/models/data-access', () => ({
  MappingQuantities: {
    length: 'Length',
    width: 'Width'
  }
}));

describe('ModelsService', () => {
  const models3DConfig: Models3DConfig = <any>{
    psetsURI: 'https://pset-test.uri.comlibs/',
  };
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
        { provide: TRIMBLE_MODEL_API_URI, useFactory: () => ({}) },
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
      subject.loadModels('estimate-id').subscribe((models: Model3D[]) => {
        expect(models.length).toEqual(1);
      });
    });
  });

  describe('addModelAndTakeoffItems', () => {
    it('should add Model and takeoff items', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      let model: AddModelDetails = {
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
        quantityMappings: [{ quantityName: 'Width' as any, mappingFields: ['Frame Width,Construction'] }],
        isMetricJob: true,
      };
      subject.addModelAndTakeoffItems(model).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel`);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(
        Object({
          referenceId: 'connectFileId',
          modelVersionId: undefined,
          estimateId: 'estimateId',
          name: '3DModel1',
          groupProperties: ['Class,Tekla Common'],
          itemTypes: ['other', 'beam', 'column'],
          modelProperties: ['Class,Tekla Common', 'Frame Width,Construction'],
          thumbnailPath: 'mode1.png',
          createdDate: '21/06/23',
          id: 'id1',
          status: '1',
          connectFileId: 'connectFileId',
          quantityMappings: [{ quantityName: 'Width', mappingFields: ['Frame Width,Construction'] }],
          isMetricJob: true,
        })
      );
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

  describe('deleteModel', () => {
    it('should delete Model', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      let model: Model3D = {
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
      };

      subject.deleteModel(model).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(
        `${model3DQuantityTakeoffURI}/Connect3DModel/${model.id}/${model.estimateId}`
      );
      expect(request.request.method).toEqual('DELETE');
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
        projectId: 'projectId',
        customerId: 'customerId',
        connectFileId: 'connectFileId',
        itemTypes: ['other', 'beam', 'column'],
        modelProperties: ['Class,Tekla Common', 'Frame Width,Construction'],
        groupProperties: ['Class,Tekla Common'],
        quantityMappings: [{ quantityName: 'Width' as any, mappingFields: ['Frame Width,Construction'] }],
        isMetricJob: true,
      };
      subject.addModelAndTakeoffItems(model).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel`);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('loadModelProperties', () => {
    it('should load models properties', () => {
      const modelsServiceURI = TestBed.inject(TRIMBLE_MODEL_API_URI);
      const subject: ModelsService = TestBed.inject(ModelsService);
      subject.loadModelProperties('connectFileId').subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(
        `${modelsServiceURI}/models/connectFileId/psetdefs?top=30000&offset=0`
      );
      expect(request.request.method).toEqual('GET');
    });
  });

  describe('updateModel', () => {
    it('should call the update Model PATCH API with updateRequest as param and Base Url should be appended with "/Connect3DModel/3DModel"', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      let update3DModelRequest: Update3DModelRequest = {
        id: '1',
        fieldName: 'name',
        updatedValue: ' updated Name',
      };
      subject.updateModel(update3DModelRequest).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel/3DModel`);
      expect(request.request.method).toEqual('PATCH');
    });
  });
});

describe(getPropertiesForAdditionalPSet.name, () => {
  const mapFn = (name: string, setName: string): PropertyInfo => {
    return {
      id: `${name},${setName}`,
      name,
      setName,
      type: 'string'
    }
  };

  it('should return the expected properties when reference object is passed as setname', () => {
    const setName = AdditionalPsets.ReferenceObject;
    const expectedValue: PropertyInfo[] = [
      ReferenceObjectPsetProperties.FileFormat,
      ReferenceObjectPsetProperties.CommonType,
      ReferenceObjectPsetProperties.GuidIFC,
      ReferenceObjectPsetProperties.GuidMS
    ].map(name => mapFn(name, setName));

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
      ProductPsetProperties.Application
    ].map(name => mapFn(name, setName));

    const result = getPropertiesForAdditionalPSet(setName);

    expect(result).toEqual(expectedValue);
  });

  it('should return the expected properties when PresentationLayer is passed as setname', () => {
    const setName = AdditionalPsets.PresentationLayers;
    const expectedValue: PropertyInfo[] = [
      PresentationLayersPsetProperties.Layer
    ].map(name => mapFn(name, setName));

    const result = getPropertiesForAdditionalPSet(setName);

    expect(result).toEqual(expectedValue);
  });

  describe('getQuantityFields', () => {
    it('should return an array of QuantityField objects', () => {
      // Arrange
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      const expectedFields: QuantityField[] = [
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' }
      ];
  
      // Act
      const result = getQuantityFields();
  
      // Assert
      expect(result).toEqual(expectedFields);
    });
  
    it('should return an empty array if MappingQuantities is not defined', () => {
      // Arrange
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {}
      }));
  
      // Act
      jest.clearAllMocks();
      const result = getQuantityFields();
  
      // Assert
      expect(result).toEqual([]);
    });
  });
});
