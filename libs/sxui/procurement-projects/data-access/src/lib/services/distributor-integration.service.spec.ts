import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DistributorIntegrationService } from './distributor-integration.service';
import { DISTRIBUTOR_INTEGRATION_BASE_URI } from '@hcworkspace/sxui/procurement-projects/tokens';

describe('DistributorIntegrationService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [
            DistributorIntegrationService, 
            { provide: DISTRIBUTOR_INTEGRATION_BASE_URI, useFactory: () => 'http://distributor-integration/v3' }
          ]
        });
    });

    it('should be created', () => {
      const distributorIntegrationService = TestBed.inject(DistributorIntegrationService);
      expect(distributorIntegrationService).toBeTruthy();
    });

    describe('getErpRegistrations', () => {
      it('should GET erpRegistrations', () => {
        const distributorIntegrationURI = TestBed.inject(DISTRIBUTOR_INTEGRATION_BASE_URI);

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(DistributorIntegrationService);
        const results = [];

        const distributorId = "distributorIdTest";
        const queryType = "queryTypeTest";

        subject.getErpRegistrations(distributorId, queryType).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`${distributorIntegrationURI}/ErpRegistrations?DistributorId=${distributorId}&QueryType=${queryType}`);
        request.flush(1);

        expect(request.request.method).toEqual("GET");
        expect(request.request.url).toEqual(`${distributorIntegrationURI}/ErpRegistrations?DistributorId=${distributorId}&QueryType=${queryType}`);
      });
    });
});
