import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  SORT_DIRECTION,
} from '@hcworkspace/shared/estimating/drawings/model';
import { FileUploadResponse, PARENT_TYPE, STATUS, TYPE } from '@hcworkspace/shared/platform/projects/model';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { DrawingsService } from './drawings.service';

describe('DrawingService', () => {
  let drawingsDataAccessConfig: DrawingsDataAccessConfig;
  const serverlessUrl = 'http://service/conversionserverless';
  const annotationsBaseUri = 'http://annotations.service/annotationservice';

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };

    drawingsDataAccessConfig = MockService(DrawingsDataAccessConfig, {
      drawingsURI: 'http://service/drawings',
      drawingsConvertServerlessURI: serverlessUrl,
      connectURI: 'trimble-connect-url',
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri },
        { provide: DrawingsDataAccessConfig, useValue: drawingsDataAccessConfig },
        { provide: Store, useFactory: () => store },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DrawingsService);
    expect(subject).toBeTruthy();
  });

  describe('getDrawingsForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified id', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsForEstimate('estimate-id').subscribe((drawings) => {});

      const req = httpTestingController.expectOne('http://service/drawings/drawing/list/estimate-id');
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });

    it('should return drawings', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.getDrawingsForEstimate('estimate-id').subscribe((drawings: Drawing[]) => {
        expect(drawings).toEqual(<any>[{ name: 'drawing' }]);
      });

      const req = httpTestingController.expectOne('http://service/drawings/drawing/list/estimate-id');
      req.flush([{ name: 'drawing' }]);
    });

    describe('updateDrawingName', () => {
      it('should send a patch request to replace drawing name', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingName('drawing-1', 'new name').subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);

        req.flush([]);
      });
    });

    describe('swapDrawings', () => {
      it('should send a patch request to swap drawing1 with drawing2 and changing the name if drawing 1 ', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject
          .swapDrawings('drawing-1', 'drawing-2', 'drawing-1_OLD', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 })
          .subscribe();

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawingcompare/drawing-2');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          { op: 'replace', path: '/name', value: 'drawing-1_OLD' },
          { op: 'replace', path: '/id', value: 'drawing-1' },
          { op: 'replace', path: '/transformMatrix', value: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 } },
        ]);

        req.flush([]);
      });
    });

    describe('updateDrawingOrder', () => {
      it('should send a patch request to replace drawing order', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingOrder('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/order', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingScale', () => {
      it('should send a patch request to replace drawing scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingScale('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/scaleId', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingFullScale', () => {
      it('should send a patch request to replace drawing full scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const scale = <Scale>{
          id: 'scale-id',
          screenLength: 50,
          drawingLength: 30,
          name: 'mock-scale',
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingFullScale('drawing-1', scale).subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/scale/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          { op: 'replace', path: '/scale', value: scale },
          { op: 'replace', path: '/scaleId', value: 'scale-id' },
        ]);

        req.flush([]);
      });
    });

    describe('swapDrawingOverlay', () => {
      it('should send a patch request to swap the ids on overlays that have either drawing id', () => {
        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingsService = TestBed.inject(DrawingsService);

        const overlay = <any>{
          initialDrawingId: '1234',
          revisedDrawingId: '5678',
          estimateId: 'Est_1234',
        };

        subject.swapDrawingOverlay(overlay).subscribe();

        const expectedUrl = configStub.drawingsURI + '/overlay/swap';

        const req = httpTestingController.expectOne(expectedUrl);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual({
          initialDrawingId: '1234',
          revisedDrawingId: '5678',
          estimateId: 'Est_1234',
        });

        req.flush([]);
      });
    });

    describe('updateMultipleDrawingsFullScale', () => {
      it('should send a post request to update scale on multiple drawings', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const scale = <Scale>{
          id: 'scale-id',
          screenLength: 50,
          drawingLength: 30,
          name: 'mock-scale',
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateMultipleDrawingsFullScale(['drawing-1', 'drawing-2'], scale).subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/scale');
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({ scale, drawingIds: ['drawing-1', 'drawing-2'] });

        req.flush([]);
      });
    });

    describe('updateDrawingRotation', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingRotation('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/rotation', value: 5 }]);

        req.flush([]);
      });
    });

    describe('saveLegend', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject
          .saveLegend('drawing-1', {
            active: true,
            position: { angle: 1, left: 2, scaleX: 3, scaleY: 4, top: 5 },
            sortItem: { direction: SORT_DIRECTION.Descending, property: 'quantity' },
          })
          .subscribe(() => {});

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          {
            op: 'replace',
            path: '/legend',
            value: {
              active: true,
              position: { angle: 1, left: 2, scaleX: 3, scaleY: 4, top: 5 },
              sortItem: { direction: SORT_DIRECTION.Descending, property: 'quantity' },
            },
          },
        ]);

        req.flush([]);
      });
    });

    describe('deleteDrawing', () => {
      it('should call the delete drawing endpoint using the DELETE request method', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.deleteDrawing('drawing-1').subscribe();

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.url).toEqual('http://service/drawings/drawing/drawing-1');
      });
    });

    describe('deleteDrawings', () => {
      it('should call the delete drawings endpoint using the DELETE request method', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const mockDrawingIds = ['drawing-1', 'drawing-2'];
        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.deleteDrawings(mockDrawingIds).subscribe();

        const req = httpTestingController.expectOne('http://service/drawings/drawing');
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.url).toEqual('http://service/drawings/drawing');
        expect(req.request.body).toEqual(mockDrawingIds);
      });
    });
  });

  describe('saveDocumentToConvert', () => {
    it('should PUT document to convert', (done) => {
      const documentToConvert: DocumentToConvert = {
        documentId: 'test-documentId',
        estimateId: 'test-estimateId',
        scaleId: NOT_SET_SCALE_ID,
        connectFileId: 'connect-file-id',
        runAutoDetection: false,
      };

      const subject = TestBed.inject(DrawingsService);
      subject.saveDocumentToConvert(documentToConvert).subscribe((result) => {
        expect(result).toEqual(documentToConvert);
        done();
      });

      const httpTestController = TestBed.inject(HttpTestingController);
      const req = httpTestController.expectOne({
        url: 'http://service/drawings/document',
        method: 'PUT',
      });
      expect(req.request.body).toEqual(documentToConvert);
      req.flush(documentToConvert);
    });
  });

  describe('updateCustomerForDrawingsOfEstimate', () => {
    it('should call update customer endpoint with given estimate id', (done) => {
      const subject = TestBed.inject(DrawingsService);
      subject.updateCustomerForDrawingsOfEstimate('test-estimateId').subscribe((result) => {
        expect(result).toEqual({ drawingsUpdatedCount: 1 });
        done();
      });

      const httpTestController = TestBed.inject(HttpTestingController);
      const req = httpTestController.expectOne({
        url: 'http://service/drawings/drawing/updateCustomer/test-estimateId',
        method: 'POST',
      });
      req.flush({ drawingsUpdatedCount: 1 });
    });
  });

  describe('requestUploadDrawings', () => {
    it('should make a request to the converion serverless upload endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const files = [new File([], 'dummy-file-name1.pdf'), new File([], 'dummy-file-name-2.pdf')];
      const request = {
        convertTo: 'dummy-convert-type',
        files: files,
        estimateId: 'dummy-estimate-id',
      };
      subject.requestUploadDrawings(request).subscribe((uploadResponse) => {});

      const req = httpTestingController.expectOne(
        `${serverlessUrl}/UploadRequest/?estimate-id=${request.estimateId}&convert-to=${request.convertTo}`
      );
      expect(req.request.method).toEqual('POST');
      expect(JSON.stringify(req.request.body)).toEqual(JSON.stringify(files.map((x) => x.name)));

      req.flush({ data: [] });
    });
  });

  describe('uploadDrawings', () => {
    it('should make a request to the azure storage upload content endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const files = [new File([], 'dummy-file-name1.pdf'), new File([], 'dummy-file-name-2.pdf')];
      const conversionUploadFileResponse1 = {
        conversionId: 'dummy-conversion-id-1',
        metadata: null,
        sharedUploadUrl: 'dummy-conversion-id-1',
        uploaded: true,
        converted: false,
      };

      const conversionUploadFileResponse2 = {
        conversionId: 'dummy-conversion-id-2',
        metadata: {},
        sharedUploadUrl: 'dummy-conversion-id-2',
        uploaded: true,
        converted: false,
      };

      const conversionUploadResponse = [conversionUploadFileResponse1, conversionUploadFileResponse2];

      subject.uploadDrawings(conversionUploadResponse, files).subscribe((uploadResponse) => {});

      const req1 = httpTestingController.expectOne(conversionUploadFileResponse1.sharedUploadUrl);
      const req2 = httpTestingController.expectOne(conversionUploadFileResponse2.sharedUploadUrl);

      expect(req1.request.method).toEqual('PUT');
      expect(req1.request.headers.get('skipIntercept')).toBe('true');
      expect(req1.request.headers.get('x-ms-blob-type')).toBe('BlockBlob');
      expect(req1.request.headers.get('x-ms-meta-drawingdata')).toBe(
        JSON.stringify(conversionUploadFileResponse1.metadata)
      );

      expect(JSON.stringify(req1.request.body)).toEqual(JSON.stringify(files[0]));

      req1.flush({ data: [] });
      req2.flush({ data: [] });
    });
  });

  describe('queryUploadedDrawing()', () => {
    it('should make a request to the conversion serverless GetConversionRecords endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const conversionId = 'dummy-conversion-Id';
      const estimateId = 'dummy-estimate-Id';
      subject.queryUploadedDrawing(conversionId, estimateId).subscribe((uploadResponse) => {});

      const req = httpTestingController.expectOne(
        `${serverlessUrl}/GetConversionRecords/?estimate-id=${estimateId}&conversion-id=${conversionId}`
      );

      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });
  });

  describe('updateDrawingStatus', () => {
    it('should send a patch request to replace drawing status', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.updateDrawingStatus('drawing-1', 1).subscribe((drawings) => {});

      const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/status', value: 1 }]);

      req.flush([]);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should return the drawing Ids which has annotations when successfully fetched from API endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsWithAnnotations(null).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawinghasannotations/null`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('drawingNameExists', () => {
    it('should check for duplicate drawing name', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      subject.drawingNameExists('estimate-id', 'drawing-name').subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/drawing/records/exists?estimateId=estimate-id&name=drawing-name';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('restoreDrawing', () => {
    it('should restore deleted drawing', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const drawingId = 'drawingId';
      subject.restoreDrawing(drawingId).subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/drawing/restore/' + drawingId;
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should save drawing overlay', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{};
      subject.saveDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/overlay';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should replace drawing overlay', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{ initialDrawingId: '1234' };
      subject.replaceDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/overlay/replace';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should update drawing overlay', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{ initialDrawingId: '1234' };
      subject.updateDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/overlay/update';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('getDrawingOverlays', () => {
    it('should get drawing overlays', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      subject.getDrawingOverlays('test-id').subscribe((result) => (emittedResult = result));

      const expectedUrl = configStub.drawingsURI + '/overlay/test-id';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call the delete drawing overlay endpoint using the DELETE request method', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.deleteDrawingOverlay('drawing-overlay-1').subscribe();

      const req = httpTestingController.expectOne('http://service/drawings/overlay/drawing-overlay-1');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual('http://service/drawings/overlay/drawing-overlay-1');
    });
  });

  describe('deleteAllAssociatedOverlaysForDrawing', () => {
    it('should call the deleteAllAssociatedOverlaysForDrawing endpoint using the DELETE request method', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.deleteAllAssociatedOverlaysForDrawing('drawing-1').subscribe();

      const req = httpTestingController.expectOne('http://service/drawings/overlay/drawing/drawing-1');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual('http://service/drawings/overlay/drawing/drawing-1');
    });
  });

  describe('downloadTrimbleConnectFile()', () => {
    it('should download file from Trimble Connect', fakeAsync(() => {
      const blob: Blob = {} as Blob;
      const okResponse = new Response(JSON.stringify({}), { status: 200, statusText: 'OK' });
      spyOn(okResponse, 'blob').and.returnValue(Promise.resolve(blob));
      spyOn(window, 'fetch').and.resolveTo(okResponse);

      const fileId = 'file-Id';
      const mockFile = {
        id: fileId,
        version: '1.0',
        url: 'file-download-url',
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.downloadConnectFile(fileId);

      const req = httpTestingController.expectOne(
        `${drawingsDataAccessConfig.connectURI}/files/fs/${fileId}/downloadurl`
      );

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${drawingsDataAccessConfig.connectURI}/files/fs/${fileId}/downloadurl`);

      req.flush(mockFile);

      tick();

      expect(window.fetch).toHaveBeenCalledOnceWith('file-download-url');
      expect(okResponse.blob).toHaveBeenCalled();
    }));
  });

  describe('uploadTrimbleConnectFile()', () => {
    it('should upload a file to Trimble Connect and return the upload id', (done) => {
      const parentId = 'parent-id';
      const okResponse = new Response(JSON.stringify({}), { status: 200, statusText: 'OK' });

      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });

      // Define the expected response data from POST
      const fileUploadResponse: FileUploadResponse = {
        contents: [
          {
            fileset: true,
            multipart: false,
            status: STATUS.uploadable,
            type: TYPE.singlepart,
            url: 'put-url-example',
          },
        ],
        created: '',
        createdBy: {
          id: 'userId',
          tiduuid: 'tid',
        },
        name: 'test_file.pdf',
        parentId: 'parent-id',
        parentType: PARENT_TYPE.folder,
        projectId: 'project-id',
        status: STATUS.uploadable,
        uploadId: 'upload-id',
      };

      const service: DrawingsService = TestBed.inject(DrawingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      // Call the method that uploads to TC and chains the requests
      service.uploadFileToConnect(mockFile, parentId).then((result) => {
        // Assert the success of the chain
        expect(result).toEqual('upload-id');
        done();
      });

      // Expect the POST request
      const postRequest = httpTestingController.expectOne(
        `${drawingsDataAccessConfig.connectURI}/files/fs/upload?parentId=${parentId}&parentType=FOLDER`
      );
      expect(postRequest.request.method).toEqual('POST');

      // Respond to the POST request with the expected response data
      postRequest.flush(fileUploadResponse);

      // setting timeout to allow POST promise to resolve
      setTimeout(() => {
        // Expect the PUT request with the URL from the response and the file to be uploaded
        const putRequest = httpTestingController.expectOne('put-url-example');
        expect(putRequest.request.method).toEqual('PUT');
        expect(putRequest.request.body).toBeInstanceOf(FormData);
        expect(putRequest.request.body.has('file')).toBeTrue();

        // Get the file from the FormData object in the PUT request
        const formData = putRequest.request.body as FormData;
        const uploadedFile = formData.get('file') as File;

        //Assert the file details
        expect(uploadedFile.name).toEqual(fileName);
        expect(uploadedFile.type).toEqual(fileType);

        // Assert the file content
        const reader = new FileReader();
        reader.onloadend = () => {
          expect(reader.result).toEqual(fileContent);
        };
        reader.readAsText(uploadedFile);

        // Respond to the PUT request
        putRequest.flush(okResponse);

        // Flush any remaining requests
        httpTestingController.verify();
      });
    });
  });

  describe('getConnectFileId', () => {
    it('should get the connect file id based on upload id', (done) => {
      const fileUploadId = 'file-upload-id';
      const getResponse = { fileId: 'file-id' };
      const service: DrawingsService = TestBed.inject(DrawingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getConnectFileId(fileUploadId).then((result) => {
        expect(result).toEqual(getResponse);
        done();
      });

      const getRequest = httpTestingController.expectOne(
        `${drawingsDataAccessConfig.connectURI}/files/fs/upload?uploadId=${fileUploadId}&wait=true`
      );
      expect(getRequest.request.method).toEqual('GET');

      getRequest.flush(getResponse);
    });
  });
});
