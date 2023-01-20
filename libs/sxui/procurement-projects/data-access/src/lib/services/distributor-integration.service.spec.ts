import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DistributorIntegrationConfig } from "../config/distributor-integration.config";
import { DistributorIntegrationService } from './distributor-integration.service';

describe('DistributorIntegrationService', () => {
    beforeEach(() => {
        const config: DistributorIntegrationConfig = <any>{ }

        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [DistributorIntegrationService, { provide: DistributorIntegrationConfig, useFactory: () => config }]
        });
    });

    it('should be created', () => {
      const distributorIntegrationService = TestBed.inject(DistributorIntegrationService);
      expect(distributorIntegrationService).toBeTruthy();
    });

    describe('getErpRegistrations', () => {
      it('should GET erpRegistrations', () => {
        const config = TestBed.inject(DistributorIntegrationConfig);
        config.distributorIntegrationURI = 'http://distributor-integration/v3';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(DistributorIntegrationService);
        const results = [];

        const distributorId = "distributorIdTest";
        const queryType = "queryTypeTest";

        subject.getErpRegistrations(distributorId, queryType).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`http://distributor-integration/v3/ErpRegistrations?DistributorId=${distributorId}&QueryType=${queryType}`);
        request.flush(1);

        expect(request.request.method).toEqual("GET");
        expect(request.request.url).toEqual(`http://distributor-integration/v3/ErpRegistrations?DistributorId=${distributorId}&QueryType=${queryType}`);
      });
    });
});
