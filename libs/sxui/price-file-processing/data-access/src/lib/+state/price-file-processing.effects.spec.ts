import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";
import { MetricsResponseModel } from "@hcworkspace/sxui/price-file-processing/model";
import { TestBed } from "@angular/core/testing";
import {
    DistributorFilesService
} from "../../../../../manage-contractors/data-access/src/lib/services/distributor-files.service";
import { EMPTY, of, ReplaySubject, throwError } from "rxjs";
import { provideMockActions } from "@ngrx/effects/testing";
import { PriceFileProcessingEffects } from "./price-file-processing.effects";
import { MockService } from "ng-mocks";
import * as PriceFileProcessingActions from './price-file-processing.actions';

describe('PriceFileProcessingEffects', () => {

    let actions$: ReplaySubject<any>;

    beforeEach(() => {
        const distributorFilesServiceStub = MockService(DistributorFilesService, {
            getPriceColumns: () => EMPTY
        });

        actions$ = new ReplaySubject(1);
        TestBed.configureTestingModule({
            providers: [
                PriceFileProcessingEffects,
                { provide: DistributorFilesService, useFactory: () => distributorFilesServiceStub },
                provideMockActions(() => actions$)
            ]
        });
    });

    describe('getMetrics$', () => {
        const mockMetrics = {
            "items": [{
                "fileName": "fileName",
                "priceFileId": "priceFileId",
                "priceColumnName": "priceColumnName",
                "distributorId": "distributorId",
                "dateProcessed": "2025-01-04T02:11:02Z",
                "status": "Completed",
                "totalErrors": 68,
                "totalItems": 100,
                "percentageErrors": 169,
                "hasPriceAlerts": false,
                "id": "id"
            }],
            "itemCount": 1,
            "totalPages": 1,
            "totalItems": 1,
            "pageNumber": 1,
            "pageSize": 100
        } as Paginated<MetricsResponseModel>;

        it('should return metrics with success ', () => {
            const request = { pageNumber: 1, pageSize: 100 };
            const distributorFilesService = TestBed.inject(DistributorFilesService);

            spyOn(distributorFilesService, 'getMetrics').withArgs(request.pageNumber, request.pageSize).and.returnValue(of(mockMetrics));

            const effects = TestBed.inject(PriceFileProcessingEffects);
            const emits = [];
            effects.getMetrics$.subscribe((result) => emits.push(result));

            actions$.next(
                PriceFileProcessingActions.getMetrics(
                    request
                )
            );

            expect(emits[0]).toEqual(PriceFileProcessingActions.getMetricsSuccess({ metrics: mockMetrics }));
        });

        it('should return an action when getMetrics got failed', () => {
            const request = { pageNumber: 1, pageSize: 100 };
            const distributorFilesService = TestBed.inject(DistributorFilesService);
            spyOn(distributorFilesService, 'getMetrics').and.returnValue(throwError('error'));
            const effects = TestBed.inject(PriceFileProcessingEffects);
            const emits = [];
            effects.getMetrics$.subscribe((result) => emits.push(result));

            actions$.next(
                PriceFileProcessingActions.getMetrics(
                    request
                )
            );

            expect(emits[0]).toEqual(PriceFileProcessingActions.getMetricsFailure({ errorMessage: 'error' }));
        });
    });


});
