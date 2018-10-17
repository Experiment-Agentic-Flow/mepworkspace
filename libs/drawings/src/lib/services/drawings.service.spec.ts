import { TestBed, inject, async, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { take, tap, count, expand, last, delay } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of, empty } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';
import { hot } from 'jasmine-marbles';

describe('DrawingService', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule ],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useValue: { drawingsURI: 'http://drawings.com' } },
        { provide: EstimatesFacade,
          useValue: {
            selectedEstimates$: of({ id: 'estimate-id-ccc' })
          }
        },
        { provide: AuthFacade,
          useValue: {
            userId$: of('user-id-ddd')
          }
        }
      ]
    });

    httpClient = TestBed.get(HttpClient);
    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([DrawingsService], (service: DrawingsService) => {
    expect(service).toBeTruthy();
  }));

  describe('convertDrawing', () => {
    it('should make a post request to the convert endpoint with the correct body', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-zzz', 'filename.pdf')
        .subscribe();

      var req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id-zzz', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct drawingId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        drawingId: 'drawing-id-aaa',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct jobId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        jobId: 'estimate-id-ccc',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct userId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        userId: 'user-id-ddd',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct filename', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        fileName: 'filename.pdf',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct static props', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        colorize: true,
        dpi: 150,
        incomingFormat: "pdf",
        outputFormat: "png",
        pageToConvert: null
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post requests to the query/job with jobId and includeOnlyPending = true', fakeAsync(() => inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);

      let req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

      expect(req.request.body).toEqual({
        includeOnlyPending: true,
        jobId: 'estimate-id-ccc'
      });

      expect(req.request.method).toBe('POST');
    })));

    it('should make a post requests to the query/job endpoint until an empty data array is recieved', fakeAsync(() => inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([]);
      tick(1000);
      httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job');
    })));

    it('should return an observable that emits only once when the job is complete', fakeAsync(() => inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf').pipe(count())
        .subscribe(count => expect(count).toBe(1));

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{}]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([]);
      tick(1000);
      httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job');
    })));

    it('test', inject([DrawingsService], (service: DrawingsService) => {
      let a = hot('a', { a: 2 }).pipe(take(1), expand(v => v > 1024 ? empty() : of(v*2)), last());
      a.subscribe(v => console.log(v));
    }));

    // {
    //   colorize: true
    //   dpi: 150
    //   drawingId: "mep-trimble.uksolidev.com-2b3ff54b53ef4f0a856719dc3c5a76d1"
    //   fileName: "singlePagePDF"
    //   incomingFormat: "pdf"
    //   jobId: "7797defe-3fbd-4c82-89ca-1786c5865497"
    //   outputFormat: "png"
    //   pageToConvert: null
    //   userId: "6b6b5c44-acb5-4af4-9cd9-14dba5b73446"
    // }

    // it('should return an observable that emits the response data', inject([DrawingsService], (service: DrawingsService) => {
    //   let responseData = {  };
      
    //   service.convertDrawing('drawing-id-zzz')
    //     .subscribe(v => expect(v).toBe(responseData));

    //   httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({ data: responseData });
  });

  describe('getDrawingForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified ID', inject([DrawingsService], (service: DrawingsService) => {   
      service.getDrawingForEstimate("A").subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A')
      expect(req.request.method).toEqual('GET');

      req.flush([]);
    }));

    it('should return drawings', inject([DrawingsService], (service: DrawingsService) => {
      service.getDrawingForEstimate("A").subscribe((drawings: any) => {
        expect(drawings).toEqual(['drawing'])
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A');
      req.flush({ data: ['drawing']});
    }));
  });
});
