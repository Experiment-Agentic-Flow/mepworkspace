import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, map, merge, take } from 'rxjs';
import { MergePropertiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

/**
 * Resolves merge properties before the route activates.
 *
 * Mirrors CustomPropertiesResolver: getAllApplicableColumns() in TakeoffItemGridConfig is called
 * synchronously during grid initialisation (initializeConfigurations), so merge properties must
 * already be available in the store before that point for the correct column configuration to be
 * built on first render.
 *
 * The resolver dispatches loadMergeProperties and waits for either success or failure before
 * allowing navigation to proceed, ensuring the store is populated in time.
 */
export const MergePropertiesResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const mergePropertiesFacade = inject(MergePropertiesFacade);
  const estimatesApi = inject(EstimatesApi);

  const jobId = estimatesApi.selectedEstimateId();
  mergePropertiesFacade.loadMergeProperties(jobId);

  return merge(
    mergePropertiesFacade.loadMergePropertiesSuccess$,
    mergePropertiesFacade.loadMergePropertiesFailure$
  ).pipe(
    take(1),
    map(() => true)
  );
};
