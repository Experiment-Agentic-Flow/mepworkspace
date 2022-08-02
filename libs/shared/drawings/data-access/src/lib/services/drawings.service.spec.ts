import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { Drawing, SORT_DIRECTION } from '@hcworkspace/shared/drawings/model';
import { Scale } from '@hcworkspace/data-models/estimate-models';

describe('DrawingService', () => {
  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => { }
    };

    const configStub = <any>{
      get drawingsURI() { return ''; },
      get drawingsConvertURI() { return ''; },
      get drawingsConvertServerlessURI() { return '' }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: DrawingsDataAccessConfig, useFactory: () => configStub },
        { provide: Store, useFactory: () => store }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DrawingsService);
    expect(subject).toBeTruthy();
  });

  describe('convertDrawing', () => {

    it('should make periodic get requests to the query endpoint with the convert id until the response includes completed !==null', (fakeAsync(() => {

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const configStub = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsConvertURI').and.returnValue('http://service/conversions');
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.convertDrawing('convert-id', 'filename.pdf', 'estimate-id', 'user-id').subscribe();

      httpTestingController.expectOne({ method: 'PUT', url: 'http://service/drawings/document' }, 'put document').flush({});
      tick(2000);

      const req = httpTestingController.expectOne({ method: 'POST', url: 'http://service/conversions/convert' }, 'begin query')
      expect(req.request.body).toEqual({ convertId: 'convert-id', fileName: 'filename', userId: 'user-id' });
      req.flush({});
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 1').flush({ id: 'convert-id', completed: null, failed: false });
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 2').flush({ id: 'convert-id', completed: null, failed: false });
      tick(2000)
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 3').flush({ id: 'convert-id', completed: "2019-02-01T09:54:34.265Z", failed: false });

    })));

    it('should throw an error if querying conversion fails', fakeAsync(() => {

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const configStub = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsConvertURI').and.returnValue('http://service/conversions');
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.convertDrawing('convert-id', 'filename.pdf', 'estimate-id', 'user-id').subscribe(() => fail() /*should not emit if there is an error */, ((error) => {
        expect(error.message).not.toBeUndefined();
      }));

      httpTestingController.expectOne({ method: 'PUT', url: 'http://service/drawings/document' }, 'put document').flush({});
      tick(2000);

      httpTestingController.expectOne({ method: 'POST', url: 'http://service/conversions/convert' }, 'begin query').flush({});
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 1').flush({ id: 'convert-id', completed: null, failed: false });
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 2').flush({ id: 'convert-id', completed: null, failed: true });

    }));

  });

  describe('getDrawingsForEstimate', () => {

    it('should make a request to the drawings endpoint with the specified id', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsForEstimate('estimate-id').subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://service/drawings/drawing/list/estimate-id');
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });

    it('should return drawings', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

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

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingName('drawing-1', 'new name').subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);

        req.flush([]);
      });
    });

    describe('swapDrawings', () => {
      it('should send a patch request to swap drawing1 with drawing2 and changing the name if drawing 1 ', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.swapDrawings('drawing-1', 'drawing-2',"drawing-1_OLD",{a:1,b:2,c:3,d:4,tx:5,ty:6}).subscribe();

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawingcompare/drawing-2');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          { op: 'replace', path: '/name', value: "drawing-1_OLD" },
          { op: 'replace', path: '/id', value: "drawing-1" },
          { op: 'replace', path: '/transformMatrix', value: {a:1,b:2,c:3,d:4,tx:5,ty:6} }
        ]);

        req.flush([]);
      });
    });


    describe('updateDrawingOrder', () => {
      it('should send a patch request to replace drawing order', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingOrder('drawing-1', 5).subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/order', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingScale', () => {
      it('should send a patch request to replace drawing scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingScale('drawing-1', 5).subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/scaleId', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingFullScale', () => {
      it('should send a patch request to replace drawing full scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const scale = <Scale>{
          id: "scale-id",
          screenLength: 50,
          drawingLength: 30,
          name: "mock-scale"
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingFullScale('drawing-1', scale).subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/scale/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          { op: 'replace', path: '/scale', value: scale },
          { op: 'replace', path: '/scaleId', value: "scale-id" }
        ]);

        req.flush([]);
      });
    });

    describe('updateMultipleDrawingsFullScale', () => {
      it('should send a post request to update scale on multiple drawings', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const scale = <Scale>{
          id: "scale-id",
          screenLength: 50,
          drawingLength: 30,
          name: "mock-scale"
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateMultipleDrawingsFullScale(['drawing-1', 'drawing-2'], scale).subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/scale');
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({scale, drawingIds: ['drawing-1', 'drawing-2']});

        req.flush([]);
      });
    });

    describe('updateDrawingRotation', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingRotation('drawing-1', 5).subscribe(drawings => { });

        const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/rotation', value: 5 }]);

        req.flush([]);
      });
    });

    describe('saveLegend', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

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

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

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

        const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
        spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

        const mockDrawingIds = ['drawing-1', 'drawing-2'];
        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.deleteDrawings(mockDrawingIds).subscribe();

        const req = httpTestingController.expectOne('http://service/drawings/drawing');
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.url).toEqual('http://service/drawings/drawing');
        expect(req.request.body).toEqual(mockDrawingIds);
      });
    });
  })

  describe('updateCustomerForDrawingsOfEstimate', () => {
    it('should call update customer endpoint with given estimate id', (done) => {
      const config = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(config, 'drawingsURI').and.returnValue('http://service/drawings');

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

  describe("requestUploadDrawings", () => {
    it('should make a request to the converion serverless upload endpoint', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      const serverlessUrl = 'http://service/conversionserverless';
      spyOnProperty(configStub, 'drawingsConvertServerlessURI').and.returnValue(serverlessUrl);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const files = [new File([], "dummy-file-name1.pdf"), new File([], "dummy-file-name-2.pdf")];
      const request = {
        convertTo: "dummy-convert-type",
        files: files,
        estimateId: "dummy-estimate-id"
      };
      subject.requestUploadDrawings(request).subscribe(uploadResponse => { });

      const req = httpTestingController.expectOne(`${serverlessUrl}/UploadRequest/?estimate-id=${request.estimateId}&convert-to=${request.convertTo}`);
      expect(req.request.method).toEqual('POST');
      expect(JSON.stringify(req.request.body)).toEqual(JSON.stringify(files.map(x => x.name)));

      req.flush({ data: [] });
    });
  })

  describe("uploadDrawings", () => {
    it('should make a request to the azure storage upload content endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const files = [new File([], "dummy-file-name1.pdf"), new File([], "dummy-file-name-2.pdf")];
      const conversionUploadFileResponse1 = {
        conversionId: "dummy-conversion-id-1",
        metadata: null,
        sharedUploadUrl: "dummy-conversion-id-1",
        uploaded: true,
        converted: false
      };

      const conversionUploadFileResponse2 = {
        conversionId: "dummy-conversion-id-2",
        metadata: {},
        sharedUploadUrl: "dummy-conversion-id-2",
        uploaded: true,
        converted: false
      };

      const conversionUploadResponse = [conversionUploadFileResponse1, conversionUploadFileResponse2]

      subject.uploadDrawings(conversionUploadResponse, files).subscribe(uploadResponse => { });

      const req1 = httpTestingController.expectOne(conversionUploadFileResponse1.sharedUploadUrl);
      const req2 = httpTestingController.expectOne(conversionUploadFileResponse2.sharedUploadUrl);

      expect(req1.request.method).toEqual('PUT');
      expect(req1.request.headers.get("skipIntercept")).toBe("true");
      expect(req1.request.headers.get("x-ms-blob-type")).toBe("BlockBlob");
      expect(req1.request.headers.get("x-ms-meta-drawingdata")).toBe(JSON.stringify(conversionUploadFileResponse1.metadata));

      expect(JSON.stringify(req1.request.body)).toEqual(JSON.stringify(files[0]));

      req1.flush({ data: [] });
      req2.flush({ data: [] });
    });
  })

  describe("queryuploadedDrawings", () => {
    it('should make a request to the conversion serverless GetConversionRecords endpoint', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      const serverlessUrl = 'http://service/conversionserverless';
      spyOnProperty(configStub, 'drawingsConvertServerlessURI').and.returnValue(serverlessUrl);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      const conversionId = "dummy-conversion-Id";
      const estimateId = "dummy-estimate-Id";
      subject.queryUploadedDrawing(conversionId, estimateId).subscribe(uploadResponse => { });

      const req = httpTestingController.expectOne(`${serverlessUrl}/GetConversionRecords/?estimate-id=${estimateId}&conversion-id=${conversionId}`);

      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });
  });

  describe('updateDrawingStatus', () => {
    it('should send a patch request to replace drawing status', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.updateDrawingStatus('drawing-1', 1).subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://service/drawings/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/status', value: 1 }]);

      req.flush([]);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should return the drawing Ids which has annotations when successfully fetched from API endpoint', () => {
      const config: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      const uri = 'http://annotations.service/annotationservice';
      config.annotationsURI = uri;

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsWithAnnotations(null).subscribe();

      const req = httpTestingController.expectOne(uri + '/annotations/drawinghasannotations/null');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('drawingNameExists', () => {
    it('should check for duplicate drawing name', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      subject
        .drawingNameExists('estimate-id', 'drawing-name')
        .subscribe((result) => (emittedResult = result));

      const expectedUrl =
        configStub.drawingsURI +
        '/drawing/records/exists?estimateId=estimate-id&name=drawing-name';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('restoreDrawing', () =>{
    it('should restore deleted drawing', () => {
      const configStub: DrawingsDataAccessConfig = TestBed.inject(DrawingsDataAccessConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://service/drawings');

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
  })
})
