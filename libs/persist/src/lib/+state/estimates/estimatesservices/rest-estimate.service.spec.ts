import { EstimatesConfig } from '../../../config/models/EstimatesConfig';
import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestEstimateService } from './rest-estimate.service';

describe('RestEstimateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [RestEstimateService, { provide: EstimatesConfig,
        useValue: {}}]
    });
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));
});
