import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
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

  it('should be created', inject([DrawingsService], (service: DrawingsService) => {
    expect(service).toBeTruthy();
  }));

  describe('convertDrawing', () => {
    it('should make a post request to the convert endpoint with the correct body', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-zzz', 'filename.pdf')
        .subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id-zzz', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct data to convert the drawing', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

        const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
        
      expect(req.request.body).toEqual(jasmine.objectContaining({
        drawingId: 'drawing-id-aaa',
        }));
        
      expect(req.request.body).toEqual(jasmine.objectContaining({
        jobId: 'estimate-id-ccc',
        })); 

      expect(req.request.body).toEqual(jasmine.objectContaining({
        userId: 'user-id-ddd',
        }));

      expect(req.request.body).toEqual(jasmine.objectContaining({
        fileName: 'filename.pdf',
        }));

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

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

      expect(req.request.body).toEqual({
        includeOnlyPending: true,
        jobId: 'estimate-id-ccc'
      });

      expect(req.request.method).toBe('POST');
    })));

    it('should make a post requests to the query/job endpoint until an empty data array is received and emits one notification when finished', fakeAsync(() => inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa', 'filename.pdf').pipe(count())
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
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([]); // empty array - indicates job has finished
      tick(1000);
      httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job'); // after job has finished confirm polling has stopped as well
    })));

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
