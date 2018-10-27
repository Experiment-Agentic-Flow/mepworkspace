import { EstimatesConfigService } from './../config/services/estimates-config.service';
import { TestBed, inject } from '@angular/core/testing';
import { RestConfigureService } from './rest-configure.service';
import { ToastService } from '@hcworkspace/toast';
import { HttpClientTestingModule } from '@angular/common/http/testing';

class MockEstimatesConfig {
  production: false;
  estimateURI: ''
}

describe('RestConfigureService', () => {
  beforeEach(() => {


    const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
    mockToastService.error();

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        RestConfigureService,
        {provide: EstimatesConfigService, useClass: MockEstimatesConfig},
        {provide: ToastService, useValue: mockToastService}
      ]
    });
  });

  it('should be created', inject([RestConfigureService], (service: RestConfigureService) => {
    expect(service).toBeTruthy();
  }));
});
