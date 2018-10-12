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
});
