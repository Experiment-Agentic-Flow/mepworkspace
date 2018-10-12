import { TestBed, inject } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClient } from '@angular/common/http';

describe('DrawingService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingsService,
        { provide: HttpClient, useValue: {} },
        { provide: DrawingsConfig, useValue: {} }
      ]
    });
  });

  it('should be created', inject([DrawingsService], (service: DrawingsService) => {
    expect(service).toBeTruthy();
  }));

  describe('getDrawingByJob', () => {
    // it('should make a http request for the specified job ID', inject([DrawingsService], (service: DrawingsService) => {
      
    // }));

    // it('should make a http request to the drawing endpoint', inject([DrawingsService], (service: DrawingsService) => {
      
    // }));

    // it('should return drawings', inject([DrawingsService], (service: DrawingsService) => {
    //   let expected = [];  
    //   service.getDrawingByJob("").subscribe(drawings => {
    //       expect(drawings).toEqual(expected);
    //     });
    // }));

  });
});
