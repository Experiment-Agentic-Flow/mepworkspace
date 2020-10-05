import { DrawingsFacade } from '@hcworkspace/drawings';
import { TestBed, inject } from '@angular/core/testing';

import { ScalesService } from './scales.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';

describe('ScalesService', () => {
  let httpTestingController: HttpTestingController;
  const drawingConfig = <any>{
    estimateIdSelector() { return 'estimate-id'; }
  };

  beforeEach(() => {

  
    const drawingsFacadeStub = <any>{
      allDrawingScales$: of()     
    }

    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [ScalesService,
        { provide: DrawingsConfig, useValue: {}},
        { provide: DrawingsConfig, useFactory: () => drawingConfig },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }]
    });

    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([ScalesService], (service: ScalesService) => {
    expect(service).toBeTruthy();
  }));

  it('should call httpClient get with correct URL.', () => {
    const service: ScalesService = TestBed.get(ScalesService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawingScales$ =  of();
    drawingConfig.drawingScalesURI = 'https://dev-canvasUtilities';
    const isMetric = false;
    const selectedDrawingId = '1234';
    service.getScalesForTenant(false, "1234").subscribe();
    const url = `${drawingConfig.drawingScalesURI}/scale/list/${isMetric}/${selectedDrawingId}`;
    const testRequest = httpTestingController.expectOne(url);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(url);
  });
});
