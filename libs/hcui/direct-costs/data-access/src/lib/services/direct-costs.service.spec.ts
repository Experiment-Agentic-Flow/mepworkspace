import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DirectCostsConfig } from '../config/direct-costs.config';
import { DirectCostsService } from './direct-costs.service';

describe('DirectCostsService', () => {
  const config: DirectCostsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DirectCostsService, { provide: DirectCostsConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const service: DirectCostsService = TestBed.inject(DirectCostsService);
    expect(service).toBeTruthy();
  });
  describe('Get Direct Costs list', () => {
    it('should emit the direct costs lists when successfully fetched from API endpoint', () => {
      const config: DirectCostsConfig = TestBed.inject(DirectCostsConfig);
      config.directCostURI = 'http://directCostURI.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DirectCostsService = TestBed.inject(DirectCostsService);

      subject.getDirectCosts('contractId1').subscribe();

      const req = httpTestingController.expectOne('http://directCostURI.service/directcosts/records?contractId=contractId1');
      expect(req.request.method).toEqual('GET');
    });
  });
});
