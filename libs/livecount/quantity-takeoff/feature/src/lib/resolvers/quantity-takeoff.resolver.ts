import { inject } from "@angular/core";
import { ResolveFn } from "@angular/router";
import { EstimatesApi } from "@hcworkspace/shared/estimating/estimates/api";
import { ModelsFacade } from "@hcworkspace/livecount/models/data-access";
import { Actions, ofType } from "@ngrx/effects";
import * as ModelsActions from "@hcworkspace/livecount/models/data-access";
import { map, merge, of, switchMap, take, tap } from "rxjs";

export const QuantityTakeoffResolver: ResolveFn<boolean> = () => {
    const estimatesApi = inject(EstimatesApi);
    const modelsFacade = inject(ModelsFacade);
    const actions$ = inject(Actions);

    return estimatesApi.selectedEstimateId$.pipe(
        take(1),
        switchMap((estimateId) => {
            if (!estimateId) {
                return of(false); // No estimate selected
            }

            // Check if models data is already downloaded
            return modelsFacade.connectModelsDataDownloaded$.pipe(
                take(1),
                switchMap((dataDownloaded) => {
                    // If data is already downloaded, allow navigation
                    if (dataDownloaded === true) {
                        return of(true);
                    }

                    // Otherwise, load the model metadata
                    modelsFacade.getAllModelMetadataForAnEstimate(estimateId);

                    const success$ = actions$.pipe(
                        ofType(ModelsActions.getAllModelMetadataForAnEstimateSuccess),
                        map(() => true)
                    );

                    const error$ = actions$.pipe(
                        ofType(ModelsActions.getAllModelMetadataForAnEstimateFailure),
                        tap((error) => {
                            console.error('Error loading model metadata:', error);
                        }),
                        map(() => false)
                    );

                    return merge(success$, error$).pipe(take(1));
                })
            );
        })
    );
};