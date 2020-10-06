import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Drawing } from '../models/drawing-model';


describe('DrawingService', () => {
  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => { }
    };

    const configStub = <any>{
      get getSelectedEstimateId() { return null; },
      get drawingsURI() {
        return '';
      },
      get drawingsConvertURI() {
        return '';
      },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: DrawingsDataAccessConfig, useFactory: () => configStub },
        { provide: EstimatesFacade, useFactory: () => ({}) },
        { provide: Store, useFactory: () => store }
      ]
    });
  });

  afterEach(() => {
    const httpTestingController = TestBed.inject(HttpTestingController);
    httpTestingController.verify();
  });

  it('should be created', () => {
    const subject = TestBed.inject(DrawingsService);
    expect(subject).toBeTruthy();
  });

  describe('convertDrawing', () => {
   
    it('should make periodic get requests to the query endpoint with the convert id until the response includes completed!==null', (fakeAsync(() => {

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
      expect(req.request.method).toBe('POST');
      req.flush({});
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 1').flush({ id: 'convert-id', completed: null, failed: false });
      tick(2000);
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 2').flush({ id: 'convert-id', completed: null, failed: false });
      tick(2000)
      httpTestingController.expectOne({ method: 'GET', url: 'http://service/conversions/convert/query/convert-id' }, 'poll 3').flush({ id: 'convert-id', completed: "2019-02-01T09:54:34.265Z", failed: false });

    })));

    it('should throw an error if querying the conversion returns failed=true', fakeAsync(() => {
      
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
  })
})
