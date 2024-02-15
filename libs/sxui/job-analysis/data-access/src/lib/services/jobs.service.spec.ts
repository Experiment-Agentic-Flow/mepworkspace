import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { JobsService } from "./jobs.service";
import {PRICING_MANAGER_BASE_URI} from "@hcworkspace/shared/content/distributor/pricing/tokens";

describe('JobsService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                JobsService,
                { provide: PRICING_MANAGER_BASE_URI, useFactory: () => 'https://distributorPricing' },
            ],
        });
    });

    it('should be created', () => {
        const subject = TestBed.inject(JobsService);
        expect(subject).toBeTruthy();
    });

    describe('getJobsByPriceRequestId()', () => {
        it('should call getJobsByPriceRequestId method', () => {
            const subject = TestBed.inject(JobsService);
            const getJobsByPriceRequestIdSpy = spyOn(subject, 'getJobsByPriceRequestId').and.callThrough();
            subject.getJobsByPriceRequestId('priceRequestId');
            expect(getJobsByPriceRequestIdSpy).toHaveBeenCalled();
        });
    });
});
