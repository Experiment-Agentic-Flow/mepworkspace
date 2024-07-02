import { Store } from '@ngrx/store';
import { ModelsService } from './models.service';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ListPSetsResponse } from 'trimble-connect-sdk';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Models3DConfig } from '../config/models.config';
import { AddModelDetails, ColumnOptions, Model3D } from '@hcworkspace/livecount/models/model';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { TRIMBLE_MODEL_API_URI } from '@hcworkspace/shared/platform/tokens';
import { Column } from '@trimble-oss/modus-web-components/loader';
import { MappingQuantities } from 'libs/livecount/models/feature/src/lib/assets/default-data/mapping-quantities';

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
      subject.loadModels('estimate-id', 'project-id').subscribe((models: ListPSetsResponse) => {
        expect(models.items.length).toEqual(1);
      });
    });
  });

  describe('createLibrary', () => {
    it('should create library', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      subject.createLibrary('estimate-id', 'customer-id').subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(`${models3DConfig.psetsURI}libs/`);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('createDefinition', () => {
    it('should create Definition', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      subject.createDefinition('estimate-id', 'project-id').subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(`${models3DConfig.psetsURI}libs/estimate-id/defs`);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('addOrUpdateModel', () => {
    it('should add Model', () => {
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
        quantityMappings: [{quantityName: MappingQuantities.width, mappingFields: ["Frame Width,Construction"]}]
      };
      subject.addOrUpdateModel(model).subscribe();
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(
        `${models3DConfig.psetsURI}psets/${model.id}/${model.projectId}/${model.estimateId}`
      );
      expect(request.request.method).toEqual('PATCH');
      expect(request.request.body).toEqual({
        props: Object({
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'mode1.png',
          status: '1',
          createdDate: '21/06/23',
          estimateId: 'estimateId',
          projectId: 'projectId',
          customerId: 'customerId',
          connectFileId: 'connectFileId',
        }),
      });
    });
  });

  describe('loadConnectFileThumbnail()', () => {
    it('should load file thumbnail from Trimble Connect', fakeAsync(() => {
      const blob: Blob = {} as Blob;
      const okResponse = new Response(JSON.stringify({}), { status: 200, statusText: 'OK' });
      spyOn(okResponse, 'blob').and.returnValue(Promise.resolve(blob));
      spyOn(window, 'fetch').and.resolveTo(okResponse);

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

      expect(window.fetch).toHaveBeenCalledOnceWith('thumbnail-url');
      expect(okResponse.blob).toHaveBeenCalled();
    }));
  });

  describe('deleteModel', () => {
    it('should delete Model', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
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

      subject.deleteModel(model).subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(
        `${models3DConfig.psetsURI}psets/${model.id}/${model.projectId}/${model.estimateId}`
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
        quantityMappings: [{quantityName: MappingQuantities.width, mappingFields: ["Frame Width,Construction"]}]
      };
      subject.add3DModelTakeoffItems(model).subscribe();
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

  describe('loadColumnOptions', () => {
    it('should load column options', () => {
      const subject: ModelsService = TestBed.inject(ModelsService);
      subject.loadColumnOptions('estimateId').subscribe((columnOptions: ColumnOptions) => {
        expect(columnOptions.defaultVisibleColumns.length).toEqual(1);
        expect(columnOptions.jobModelProperties.length).toEqual(1);
      });
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const model3DQuantityTakeoffURI = TestBed.inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI);
      const request = httpTestingController.expectOne(`${model3DQuantityTakeoffURI}/Connect3DModel/estimateId`);
      expect(request.request.method).toEqual('GET');
    });
  });
});
