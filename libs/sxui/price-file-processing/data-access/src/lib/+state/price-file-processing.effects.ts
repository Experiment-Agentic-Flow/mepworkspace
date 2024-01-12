import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as PriceFileProcessingActions from './price-file-processing.actions';
import { catchError, map, mergeMap } from "rxjs/operators";
import { of } from "rxjs";
import {
    DistributorFilesService
} from "../../../../../manage-contractors/data-access/src/lib/services/distributor-files.service";

@Injectable()
export class PriceFileProcessingEffects {

    getMetrics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PriceFileProcessingActions.getMetrics),
            mergeMap((action) =>
                this.distributorFilesService.getMetrics(action.pageNumber, action.pageSize).pipe(
                    map(metrics => PriceFileProcessingActions.getMetricsSuccess({ metrics })),
                    catchError(error => of(PriceFileProcessingActions.getMetricsFailure({ errorMessage: error })))
                )
            )
        )
    );

    constructor(private actions$: Actions,
                private distributorFilesService: DistributorFilesService,) {
    }
}
