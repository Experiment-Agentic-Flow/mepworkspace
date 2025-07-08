import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, catchError, filter, map, of, switchMap, take, tap } from 'rxjs';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

/**
 * Resolver that ensures models data is loaded before allowing navigation.
 *
 * Flow:
 * 1. Wait for modelsLoaded$ to be true
 * 2. Fetch the current models data
 * 3. Trigger downloadConnectModelsData with the fetched models
 * 4. Resolve to allow navigation
 */
export const QuantityTakeoffResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const modelsApi = inject(ModelsApi);
  const quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);

  return modelsApi.modelsLoaded$.pipe(
    // Wait for models to be loaded
    filter(loaded => loaded === true),
    take(1),

    // Once models are loaded, fetch the models data
    switchMap(() => modelsApi.models$.pipe(take(1))),

    // Trigger the download process with the fetched models
    tap(models => {
      quantityTakeoffManagerFacade.downloadConnectModelsData(models);
      quantityTakeoffManagerFacade.getChangeSetsForModels(models);
    }),

    // Map to true to allow navigation to proceed
    map(() => {
      console.log('Models loaded and download initiated, proceeding with navigation');
      return true;
    }),

    // Handle errors properly
    catchError(error => {
      console.error('Error in QuantityTakeoffResolver:', error);
      return of(false);
    })
  );
};