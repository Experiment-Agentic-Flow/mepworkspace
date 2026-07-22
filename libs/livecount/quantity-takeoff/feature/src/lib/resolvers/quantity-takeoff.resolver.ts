import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, catchError, filter, forkJoin, map, merge, of, shareReplay, switchMap, take, tap } from 'rxjs';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import {
  CustomPropertiesFacade,
  MergePropertiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

/**
 * Resolver that ensures custom properties, merge properties, and models data are loaded before
 * allowing navigation.
 *
 * Custom properties and merge properties are loaded here (rather than via separate resolvers)
 * because they are only ever used within quantity-takeoff, and — more importantly — model
 * reprocessing (triggered by loadQuantityTakeoffData below) reads
 * CustomPropertiesFacade.customProperties() / MergePropertiesFacade.mergeProperties() to build the
 * estimateCustomProperties / mergeProperties used by the data-processor worker. Loading them via
 * sibling resolvers in the same `resolve` array would run concurrently with this resolver, creating
 * a race condition where reprocessing could start before custom/merge properties are available.
 * Dispatching the loads here and gating the download on both settling guarantees custom properties
 * and merge properties are in the store before reprocessing kicks off.
 *
 * Note on customPropertiesLoaded$/mergePropertiesLoaded$: the load success$/failure$ streams are hot
 * Actions streams with no replay of their own. If we only subscribed to them at the end (after
 * models finish loading), a slow models load could let the success/failure action fire and pass by
 * *before* we ever subscribed — the resolver would then wait forever for an emission that already
 * happened, blocking navigation indefinitely. To avoid this, we start listening immediately (before
 * models even begin loading) and use shareReplay(1) to cache the outcome so the later switchMap
 * always receives it, regardless of how long models take to load.
 *
 * Flow:
 * 1. Start listening for the custom/merge properties load outcomes, and dispatch both loads
 * 2. Wait for modelsLoaded$ to be true
 * 3. Fetch the current models data
 * 4. Wait for custom properties AND merge properties to settle (success or failure) — replayed if already settled
 * 5. Trigger loadQuantityTakeoffData with the fetched models
 * 6. Resolve to allow navigation
 */
export const QuantityTakeoffResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const modelsApi = inject(ModelsApi);
  const quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);
  const customPropertiesFacade = inject(CustomPropertiesFacade);
  const mergePropertiesFacade = inject(MergePropertiesFacade);
  const estimatesApi = inject(EstimatesApi);

  // Subscribe eagerly so the success/failure emission is captured as soon as it fires, and
  // replayed to whichever downstream subscriber joins later (see note above).
  const customPropertiesLoaded$ = merge(
    customPropertiesFacade.loadCustomPropertiesSuccess$,
    customPropertiesFacade.loadCustomPropertiesFailure$
  ).pipe(take(1), shareReplay(1));
  customPropertiesLoaded$.subscribe();

  const mergePropertiesLoaded$ = merge(
    mergePropertiesFacade.loadMergedPropertiesSuccess$,
    mergePropertiesFacade.loadMergedPropertiesFailure$
  ).pipe(take(1), shareReplay(1));
  mergePropertiesLoaded$.subscribe();

  customPropertiesFacade.loadCustomProperties();
  mergePropertiesFacade.loadMergedProperties(estimatesApi.selectedEstimateId());

  return modelsApi.modelsLoaded$.pipe(
    // Wait for models to be loaded
    filter((loaded) => loaded === true),
    take(1),

    // Once models are loaded, fetch the models data
    switchMap(() => modelsApi.models$.pipe(take(1))),

    // Before triggering reprocessing, ensure custom properties and merge properties have both
    // settled (success or failure) — this is the last gate before loadQuantityTakeoffData to
    // avoid the race condition. forkJoin listens to both streams together and only emits once
    // both have settled, rather than nesting one switchMap inside another.
    switchMap((models) => forkJoin([customPropertiesLoaded$, mergePropertiesLoaded$]).pipe(map(() => models))),

    // Trigger the download process with the fetched models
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
