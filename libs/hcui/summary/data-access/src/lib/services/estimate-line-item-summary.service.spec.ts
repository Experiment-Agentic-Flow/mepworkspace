import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemSummaryService } from './estimate-line-item-summary.service';
import { SummaryNotification } from '../models/summary-notification-model';

describe('Estimate Line Item Summary Service', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [EstimateLineItemSummaryService, { provide: SummaryDataAccessConfig, useValue: {} }]
        });
    });

    it('should be created', () => {
        const subject = TestBed.inject(EstimateLineItemSummaryService);
        expect(subject).toBeTruthy();
    });

    describe('getMissingLaborAndNetPriceItemsCount', () => {
        it('should call httpClient get with correct URL.', () => {
            const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
            config.estimateLineItemSummaryURI = 'http://estimate-line-item/summary.service';

            const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

            const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
            const estimateId: string = 'estimate-fakeid';

            subject.getMissingLaborAndNetPriceItemsCount(estimateId).subscribe();

            const expectedUrl = config.estimateLineItemSummaryURI + '/notifications?estimateID=' + estimateId;
            const request = httpTestingController.expectOne(expectedUrl);

            expect(request.request.method).toEqual('GET');
            expect(request.request.url).toEqual(expectedUrl);
        });

        it('should return an observable that emits the result.', () => {
            const config: SummaryDataAccessConfig = TestBed.inject(SummaryDataAccessConfig);
            config.estimateLineItemSummaryURI = 'http://estimate-line-item/summary.service';

            const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

            const subject: EstimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
            const estimateId: string = 'estimate-fakeid';
            let data: SummaryNotification;

            subject.getMissingLaborAndNetPriceItemsCount(estimateId).subscribe(summary => (data = summary));          

            const expectedUrl = config.estimateLineItemSummaryURI + '/notifications?estimateID=' + estimateId;
            const testRequest = httpTestingController.expectOne(expectedUrl);

            expect(testRequest.request.method).toEqual('GET');
            expect(testRequest.request.url).toEqual(expectedUrl);
            
            const resultToReturn = <any>{
                missingLaborCount: 20, 
                missingNetPriceCount: 30
            };

            testRequest.flush(resultToReturn);
            expect(data).toEqual(resultToReturn);

        });
    });

});
