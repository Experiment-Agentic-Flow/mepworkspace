import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, catchError, filter, map, merge, of, shareReplay, switchMap, take, tap } from 'rxjs';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import {
  CustomPropertiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';

/**
 * Resolver that ensures custom properties and models data are loaded before allowing navigation.
 *
 * Custom properties are loaded here (rather than via a separate resolver) because they are only
 * ever used within quantity-takeoff, and — more importantly — model reprocessing (triggered by
 * downloadConnectModelsData below) reads CustomPropertiesFacade.customProperties() to build the
 * estimateCustomProperties used by the data-processor worker. Loading custom properties via a
 * sibling resolver in the same `resolve` array would run concurrently with this resolver, creating
 * a race condition where reprocessing could start before custom properties are available. Dispatching
 * the load here and gating the download on it settling guarantees custom properties are in the store
 * before reprocessing kicks off.
 *
 * Note on customPropertiesLoaded$: loadCustomPropertiesSuccess$/Failure$ are hot Actions streams
 * with no replay of their own. If we only subscribed to them at the end (after models finish
 * loading), a slow models load could let the success/failure action fire and pass by *before* we
 * ever subscribed — the resolver would then wait forever for an emission that already happened,
 * blocking navigation indefinitely. To avoid this, we start listening immediately (before models
 * even begin loading) and use shareReplay(1) to cache the outcome so the later switchMap always
 * receives it, regardless of how long models take to load.
 *
 * Flow:
 * 1. Start listening for the custom properties load outcome, and dispatch loadCustomProperties
 * 2. Wait for modelsLoaded$ to be true
 * 3. Fetch the current models data
 * 4. Wait for custom properties to settle (success or failure) — replayed if already settled
 * 5. Trigger loadQuantityTakeoffData with the fetched models
 * 6. Resolve to allow navigation
 */
export const QuantityTakeoffResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const modelsApi = inject(ModelsApi);
  const quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);
  const customPropertiesFacade = inject(CustomPropertiesFacade);

  // Subscribe eagerly so the success/failure emission is captured as soon as it fires, and
  // replayed to whichever downstream subscriber joins later (see note above).
  const customPropertiesLoaded$ = merge(
    customPropertiesFacade.loadCustomPropertiesSuccess$,
    customPropertiesFacade.loadCustomPropertiesFailure$
  ).pipe(take(1), shareReplay(1));
  customPropertiesLoaded$.subscribe();

  customPropertiesFacade.loadCustomProperties();

  return modelsApi.modelsLoaded$.pipe(
    // Wait for models to be loaded
    filter((loaded) => loaded === true),
    take(1),

    // Once models are loaded, fetch the models data
    switchMap(() => modelsApi.models$.pipe(take(1))),

    // Before triggering reprocessing, ensure custom properties have settled (success or failure) —
    // this is the last gate before downloadConnectModelsData to avoid the race condition
    switchMap(models => customPropertiesLoaded$.pipe(map(() => models))),

    // Trigger the load/process flow with the fetched models
    tap((models) => {
      quantityTakeoffManagerFacade.loadQuantityTakeoffData(models);
    }),

    // Map to true to allow navigation to proceed
    map(() => {
      console.log('Models loaded and QTO data load initiated, proceeding with navigation');
      return true;
    }),

    // Handle errors properly
    catchError((error) => {
      console.error('Error in QuantityTakeoffResolver:', error);
      return of(false);
    })
  );
};
