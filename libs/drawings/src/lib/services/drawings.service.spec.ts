import { TestBed, inject, async, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { take, tap, count, expand, last, delay } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of, empty } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';
import { hot } from 'jasmine-marbles';

describe('DrawingService', () => {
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

    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([DrawingsService], (subject: DrawingsService) => {
    expect(subject).toBeTruthy();
  }));

  describe('convertDrawing', () => {
    it('should make a post request to the convert endpoint with the correct body', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-zzz', 'filename.pdf')
        .subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id-zzz', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct drawingId', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        drawingId: 'drawing-id-aaa',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct jobId', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        jobId: 'estimate-id-ccc',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct userId', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        userId: 'user-id-ddd',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct filename', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        fileName: 'filename.pdf',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct static props', inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        colorize: true,
        dpi: 150,
        incomingFormat: "pdf",
        outputFormat: "png",
        pageToConvert: null
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post requests to the query/job with jobId and includeOnlyPending = true', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

      expect(req.request.body).toEqual({
        includeOnlyPending: true,
        jobId: 'estimate-id-ccc'
      });

      expect(req.request.method).toBe('POST');
    })));
    

    it('should make a post requests to the query/job endpoint until an empty data array is recieved', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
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

    it('should return an observable that emits only once when the job is complete', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf').pipe(count())
        .subscribe(emitCount => expect(emitCount).toBe(1));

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

    it('test', inject([DrawingsService], (subject: DrawingsService) => {
      const a = hot('a', { a: 2 }).pipe(take(1), expand(v => v > 1024 ? empty() : of(v*2)), last());
      a.subscribe(v => console.log(v));
    }));
  });

  describe('getDrawingForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified ID', inject([DrawingsService], (subject: DrawingsService) => {   
      subject.getDrawingForEstimate("A").subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A')
      expect(req.request.method).toEqual('GET');

      req.flush([]);
    }));

    it('should return drawings', inject([DrawingsService], (subject: DrawingsService) => {
      subject.getDrawingForEstimate("A").subscribe((drawings: any) => {
        expect(drawings).toEqual(['drawing'])
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A');
      req.flush({ data: ['drawing']});
    }));
  });
});
