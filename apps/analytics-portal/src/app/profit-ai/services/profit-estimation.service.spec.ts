import { TestBed } from '@angular/core/testing';

import { ProfitEstimationService } from './profit-estimation.service';
import { EstimateRequest } from 'src/app/profit-ai/models/estimate-request';
import { PostEstimateResponse } from 'src/app/profit-ai/models/post-estimate-response';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ProfitProfileRequest } from '../models/profit-profile-request';

@Injectable()
class MockHttpClient {
  get() { }
  put() { }
  post() { }
}

describe('ProfitEstimationService', () => {
  let service: ProfitEstimationService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: HttpClient, useClass: MockHttpClient },
      ]
    });
    service = TestBed.inject(ProfitEstimationService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should send the postEstimate request', () => {
    const payload = new EstimateRequest();
    spyOn(service.http, 'post');
    service.postEstimate(payload);
    expect(service.http.post).toHaveBeenCalled();
  });

  it('should send the postProfitProfile request', () => {
    const payload = new ProfitProfileRequest();
    spyOn(service.http, 'post');
    service.postProfitProfile(payload);
    expect(service.http.post).toHaveBeenCalled();
  });
});
