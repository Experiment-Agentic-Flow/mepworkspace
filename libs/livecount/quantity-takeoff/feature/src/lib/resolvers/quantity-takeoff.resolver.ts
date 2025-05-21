import { inject } from "@angular/core";
import { ResolveFn } from "@angular/router";
import { EstimatesApi } from "@hcworkspace/shared/estimating/estimates/api";
import { Observable, catchError, merge, of, switchMap, take, timeout } from "rxjs";
import { ModelsApi } from "@hcworkspace/livecount/models/api";

/**
 * Resolver that ensures the models data is downloaded before allowing navigation to the quantity takeoff view.
 * This resolver follows the pattern of checking for an existing state before initiating data loading,
 * and waiting for specific actions to complete before resolving.
 */
export const QuantityTakeoffResolver: ResolveFn<boolean> = () => {
    const estimatesApi = inject(EstimatesApi);
    const modelsApi = inject(ModelsApi);

    return estimatesApi.selectedEstimateId$.pipe(
        take(1),
        switchMap((estimateId) => {
            console.log('QuantityTakeoffResolver: selectedEstimateId:', estimateId);
            if (!estimateId) {
                console.warn('QuantityTakeoffResolver: No estimate selected');
                return of(false); // No estimate selected
            }

            // Check if models data is already downloaded
            return modelsApi.connectModelsDataDownloaded$.pipe(
                take(1),
                switchMap((dataDownloaded) => {
                    // If data is already downloaded, allow navigation
                    if (dataDownloaded === true) {
                        return of(true);
                    }

                    // Otherwise, load the model metadata
                    modelsApi.getAllModelMetadataForAnEstimate(estimateId);
                    
                    return merge(
                        modelsApi.downloadConnectModelsSuccess$,
                        modelsApi.downloadConnectModelsFailure$
                    ).pipe(
                        take(1),
                        timeout(30000),
                        catchError((error) => {
                            console.error('QuantityTakeoffResolver: Timeout or error waiting for models actions:', error);
                            return of(false);
                        })
                    );
                })
            );
        }),
        // Add error handling to prevent Observable from erroring out
        catchError((error) => {
            console.error('QuantityTakeoffResolver error:', error);
            return of(false); // Return false on error to block navigation
        })
    );
};