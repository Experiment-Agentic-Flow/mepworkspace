import { TestBed, inject, async } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { take, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of } from 'rxjs';

fdescribe('DrawingService', () => {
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
      service.convertDrawing('drawing-id-zzz')
        .subscribe();

      var req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id-zzz', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct drawingId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({ data: { drawingId: 'drawing-id-aaa' } });

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        drawingId: 'drawing-id-aaa',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct jobId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({ data: { drawingId: 'drawing-id-aaa' } });

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        jobId: 'estimate-id-ccc',
      }));
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct userId', inject([DrawingsService], (service: DrawingsService) => {
      service.convertDrawing('drawing-id-aaa')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({ data: { drawingId: 'drawing-id-aaa' } });

      var req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        userId: 'user-id-ddd',
      }));
      expect(req.request.method).toBe('POST');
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
    // }));
  });
});
