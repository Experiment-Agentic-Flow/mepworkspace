import { HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { MockService } from "ng-mocks";
import { EMPTY, of } from "rxjs";
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";
import { PriceRequestDetailsListService } from "./price-request-details-list.service";

describe('PriceRequestDetailsListService', () => {

    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
        isCrossReferencePopUpVisible$: of(false),
        jobs$: of(null),
        getJobsByPriceRequestIdErrorMessage$: EMPTY,
    });

    const jobsResponseMockData = {
        groupCount: 0,
        summary: null,
        totalCount: 0,
        data: [
            {
                id: 'id-0',
                priceRequestId: 'priceRequestId',
                request: {
                    source: 'source',
                    identifier: 'identifier',
                    manufacturerName: 'manufacturerName',
                    manufacturerCatalogCode: 'manufacturerCatalogCode',
                    quantity: '80'
                },
                response: {
                    source: 'source',
                    identifier: 'identifier',
                    manufacturerName: 'manufacturerName',
                    manufacturerCatalogCode: 'manufacturerCatalogCode',
                    itemDescription: 'itemDescription',
                    price: '124',
                    uom: 'uom'
                },
                matchStatus: 'Main Price',
                responseStatus: 'responseStatus',
                altItems: [
                    {
                        source: 'source',
                        identifier: 'identifier',
                        manufacturerName: 'manufacturerName',
                        manufacturerCatalogCode: 'manufacturerCatalogCode',
                        itemDescription: 'itemDescription',
                        price: '156',
                        uom: 'uom'
                    }
                ]
            },
            {
                id: 'id-1',
                priceRequestId: 'priceRequestId',
                request: {
                    source: 'source',
                    identifier: 'identifier',
                    manufacturerName: 'manufacturerName',
                    manufacturerCatalogCode: 'manufacturerCatalogCode',
                    quantity: '80'
                },
                response: {
                    source: 'source',
                    identifier: 'identifier',
                    manufacturerName: 'manufacturerName',
                    manufacturerCatalogCode: 'manufacturerCatalogCode',
                    itemDescription: 'itemDescription',
                    price: '124',
                    uom: 'uom'
                },
                matchStatus: 'Main Price',
                responseStatus: 'responseStatus',
                altItems: [
                    {
                        source: 'source',
                        identifier: 'identifier',
                        manufacturerName: 'manufacturerName',
                        manufacturerCatalogCode: 'manufacturerCatalogCode',
                        itemDescription: 'itemDescription',
                        price: '156',
                        uom: 'uom'
                    }
                ]
            }
        ]
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                PriceRequestDetailsListService,
                { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
            ],
        });
    });

    it('should be created', () => {
        const service: PriceRequestDetailsListService = TestBed.inject(PriceRequestDetailsListService);
        expect(service).toBeTruthy();
    });

    it('should call loadJobs on getJobsByPriceRequestId call only ones', fakeAsync(() => {
        const service: PriceRequestDetailsListService = TestBed.inject(PriceRequestDetailsListService);
        const jobAnalysisFacade = TestBed.inject(JobAnalysisFacade);

        jobAnalysisFacade.jobs$ = of(jobsResponseMockData);
        spyOn(jobAnalysisFacade, 'getJobsByPriceRequestId');

        let result = undefined;
        service.getJobsByPriceRequestId().then((jobs) => result = jobs);

        tick(100);

        expect(jobAnalysisFacade.getJobsByPriceRequestId).toHaveBeenCalledTimes(1);
    }));

    it('should call loadJobs multiple times based on totalCount value', fakeAsync(() => {
        const service: PriceRequestDetailsListService = TestBed.inject(PriceRequestDetailsListService);
        const mockData = {
            data: [],
            groupCount: 0,
            summary: null,
            totalCount: 356,
        };
        for (let i = 0; i < 100; i++) {
            mockData.data.push({
                ...jobsResponseMockData.data[0],
                id: 'id-' + 1
            });
        }
        spyOn(service, 'loadJobs').and.returnValue(Promise.resolve({data: mockData.data, totalCount: mockData.totalCount}));

        expect(mockData.data.length).toBe(100);

        service.getJobsByPriceRequestId();

        tick(100);

        expect(service.loadJobs).toHaveBeenCalledTimes(4);
    }));


    it('should call jobAnalysisFacade.getJobsByPriceRequestId only ones and resolve empty data when errorMessage present', fakeAsync(() => {
        const service: PriceRequestDetailsListService = TestBed.inject(PriceRequestDetailsListService);
        const jobAnalysisFacade = TestBed.inject(JobAnalysisFacade);

        jobAnalysisFacade.getJobsByPriceRequestIdErrorMessage$ = of('Error');
        spyOn(jobAnalysisFacade, 'getJobsByPriceRequestId');

        let result = undefined;
        service.getJobsByPriceRequestId().then((jobs) => result = jobs);

        tick(100);

        expect(result.length).toBe(0);
        expect(jobAnalysisFacade.getJobsByPriceRequestId).toHaveBeenCalledTimes(1);
    }));
});
