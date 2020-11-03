import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';

import { EstimateTakeoffService } from './estimate-takeoff.service';

describe('EstimateTakeoffService', () => {
  const config: EstimateTakeoffConfig = <any>{};
  const uri = 'http://estimateItem';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: EstimateTakeoffConfig, useFactory: () => config }] });
    config.estimateItemURI = uri;
  });

  it('should be created', () => {
    const service: EstimateTakeoffService = TestBed.inject(EstimateTakeoffService);
    expect(service).toBeTruthy();
  });

  it('should get the service url based on drawing id', () => {
    const service: EstimateTakeoffService = TestBed.inject(EstimateTakeoffService);

    const drawingId = 'test';
    const url = service.getTakeoffServiceUrl(drawingId);

    expect(url).toBeTruthy(`${config.estimateItemURI}/takeoffs/${drawingId}`);
  });
});
