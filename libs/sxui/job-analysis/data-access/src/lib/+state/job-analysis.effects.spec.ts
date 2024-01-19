import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import * as JobAnalysisActions from "./job-analysis.actions";


import { JobAnalysisEffects } from './job-analysis.effects';
import { JobsService } from "../services/jobs.service";
import { MockService } from "ng-mocks";

describe('JobAnalysisEffects', () => {
    let actions$: ReplaySubject<any>;
    let effects: JobAnalysisEffects;

    const jobsServiceStub = MockService(JobsService, {
        getJobsByPriceRequestId: () => EMPTY
    });

    beforeEach(() => {
        actions$ = new ReplaySubject(1);
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                JobAnalysisEffects,
                { provide: JobsService, useFactory: () => jobsServiceStub },
                provideMockActions(() => actions$)
            ],
        });
    });
    it('should be created', () => {
        effects = TestBed.inject(JobAnalysisEffects);
        expect(effects).toBeTruthy();
    });

    describe('$getJobsByPriceRequestId$', () => {
        const jobsResponseMockData = {
            groupCount: 0,
            summary: null,
            totalCount: 0,
            data: [
                {
                    id: 'id',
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

        it('should return metrics with success ', () => {
            const request = {priceRequestId: 'priceRequestId'};
            const jobsService = TestBed.inject(JobsService);

            spyOn(jobsService, 'getJobsByPriceRequestId').withArgs('priceRequestId').and.returnValue(of(jobsResponseMockData));

            const effects = TestBed.inject(JobAnalysisEffects);
            const emits = [];
            effects.$getJobsByPriceRequestId$.subscribe((result) => emits.push(result));

            actions$.next(
                JobAnalysisActions.getJobsByPriceRequestId(
                    request
                )
            );

            expect(emits[0]).toEqual(JobAnalysisActions.getJobsByPriceRequestIdSuccess({jobsByPriceRequestId: jobsResponseMockData}));
        });

        it('should return an action when getJobsByPriceRequestId got failed', () => {
            const request = {priceRequestId: 'priceRequestId'};
            const jobsService = TestBed.inject(JobsService);
            spyOn(jobsService, 'getJobsByPriceRequestId').and.returnValue(throwError('error'));
            const effects = TestBed.inject(JobAnalysisEffects);
            const emits = [];
            effects.$getJobsByPriceRequestId$.subscribe((result) => emits.push(result));

            actions$.next(
                JobAnalysisActions.getJobsByPriceRequestId(
                    request
                )
            );

            expect(emits[0]).toEqual(JobAnalysisActions.getJobsByPriceRequestIdFailure({errorMessage: 'error'}));
        });
    });
});
