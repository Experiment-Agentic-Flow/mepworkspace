import { EMPTY, of, Subject } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { PriceRequestDetailsListResolverService } from "./price-request-details-list-resolver.service";
import { PriceRequestDetailsListService } from "./price-request-details-list.service";
import * as JobAnalysisActions from "../../../../data-access/src/lib/+state/job-analysis.actions";
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";
import { MockService } from "ng-mocks";

describe('PriceRequestDetailsListResolverService', () => {
    let actions$: Subject<any>;
    let service: PriceRequestDetailsListResolverService;
    let priceRequestDetailsListService: PriceRequestDetailsListService;

    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
        isCrossReferencePopUpVisible$: of(false),
        jobs$: of(null),
        getJobsByPriceRequestIdErrorMessage$: EMPTY,
    });

    beforeEach(() => {
        actions$ = new Subject();

        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                PriceRequestDetailsListResolverService,
                { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
                provideMockActions(() => actions$),
            ],
        });
        service = TestBed.inject(PriceRequestDetailsListResolverService);
        priceRequestDetailsListService = TestBed.inject(PriceRequestDetailsListService);
    });


    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should provide true on action loadJobsByPriceRequestIdSuccess', () => {
        const getJobsByPriceRequestIdSpy = spyOn(priceRequestDetailsListService, 'getJobsByPriceRequestId');

        const emits = [];
        service.resolve().subscribe((result) => emits.push(result));

        actions$.next(JobAnalysisActions.loadJobsByPriceRequestIdSuccess({ jobs: undefined }));

        expect(emits[0]).toEqual(true);
        expect(getJobsByPriceRequestIdSpy).toHaveBeenCalled();
    });

    it('should provide false on action loadJobsByPriceRequestIdFailure', () => {
        const emits = [];
        service.resolve().subscribe((result) => emits.push(result));

        actions$.next(JobAnalysisActions.loadJobsByPriceRequestIdFailure({ errorMessage: 'errorMessage' }));

        expect(emits[0]).toEqual(false);
    });
});
