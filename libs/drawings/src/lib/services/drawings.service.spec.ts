import { TestBed, inject } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('DrawingService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule ],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useValue: { drawingsURI: 'https://hostname.com' } }
      ]
    });
    httpTestingController = TestBed.get(HttpTestingController);
  });

  it('should be created', inject([DrawingsService], (service: DrawingsService) => {
    expect(service).toBeTruthy();
  }));

  describe('getDrawingForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified ID', inject([DrawingsService], (service: DrawingsService) => {
      
      service.getDrawingForEstimate("A").subscribe(drawings => {});
      const req = httpTestingController.expectOne('https://hostname.com/takeoff/drawing/job/A')
      expect(req.request.method).toEqual('GET');
      req.flush([]);
    }));

    it('should return drawings', inject([DrawingsService], (service: DrawingsService) => {
      service.getDrawingForEstimate("A").subscribe((drawings: any) => {
        expect(drawings).toEqual(['drawing'])
      });

      const req = httpTestingController.expectOne('https://hostname.com/takeoff/drawing/job/A');
      req.flush({ data: ['drawing']});
    }));

  });
});
