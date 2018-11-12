import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RestEstimateService } from './rest-estimate.service';
import { PersistConfigService } from '../../../config/services/persist-config.service';

describe('RestEstimateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [RestEstimateService, { provide: PersistConfigService,
        useValue: {}}]
    });
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));
});
