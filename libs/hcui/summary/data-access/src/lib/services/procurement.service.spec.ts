import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProcurementService } from './procurement.service';
import { SummaryConfigService } from '../config/summary-config.service';

describe('Procurement Service', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProcurementService, { provide: SummaryConfigService, useValue: { serviceConfig: { production: false,
        summaryV2_URI: '',
        pricingUpdateURI: '',
        estimateLineItemURI: '',
        estimateLineItemURIV2: '',
        contentProcurementManagerURI: '' }} }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProcurementService);
    expect(subject).toBeTruthy();
  });

  describe('publishItemsForContentProcurement', () => {
    it('should call the createbom endpoint with the correct parameters', () => {
      const config: SummaryConfigService = TestBed.inject(SummaryConfigService);
      config.serviceConfig.contentProcurementManagerURI = 'http://procurement.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: ProcurementService = TestBed.inject(ProcurementService);

      subject.publishItemsForContentProcurement('project-id', 'estimate-id', 'estimate-name').subscribe();

      const expectedUrl = config.serviceConfig.contentProcurementManagerURI + '/bom/createbom';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(expectedUrl);
      expect(request.request.body).toEqual({ 
        projectId: 'project-id',
        sourceId: 'estimate-id',
        name: 'estimate-name',
        applicationName: 'EstimationMEP' });
    });
  });
});
