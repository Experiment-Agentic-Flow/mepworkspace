import { EstimatesConfigService } from '../../../../../estimates/src/lib/config/services/estimates-config.service';
import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestEstimateService } from './rest-estimate.service';

describe('RestEstimateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [RestEstimateService, { provide: EstimatesConfigService,
        useValue: {}}]
    });
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));
});
