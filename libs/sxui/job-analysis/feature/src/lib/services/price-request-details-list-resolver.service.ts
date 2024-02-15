import { Injectable } from '@angular/core';

import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';
import { PriceRequestDetailsListService } from "./price-request-details-list.service";
import * as JobAnalysisActions from "../../../../data-access/src/lib/+state/job-analysis.actions";

@Injectable({
    providedIn: 'root',
})
export class PriceRequestDetailsListResolverService {

    constructor(
        private actions$: Actions,
        private priceRequestDetailsListService: PriceRequestDetailsListService) {
    }

    resolve() {
        this.priceRequestDetailsListService.getJobsByPriceRequestId();
        const success$ = this.actions$.pipe(ofType(JobAnalysisActions.loadJobsByPriceRequestIdSuccess), mapTo(true));
        const error$ = this.actions$.pipe(ofType(JobAnalysisActions.loadJobsByPriceRequestIdFailure), mapTo(false));
        return merge(success$, error$).pipe(take(1));
    }
}
