import { TestBed, inject } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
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

  it('should be created', inject([DrawingsService], (subject: DrawingsService) => {
    expect(subject).toBeTruthy();
  }));

  describe('getDrawingForEstimate', () => {
    
    it('should request drawings for the given estimate id', inject([DrawingsService], (subject: DrawingsService) => {
      subject.getDrawingForEstimate("A").subscribe((drawings: any) => {
        expect(drawings).toEqual(['drawing'])
      });

      const req = httpTestingController.expectOne('https://hostname.com/takeoff/drawing/job/A')
      req.flush({ data: ['drawing']});
    }));
  });
});
