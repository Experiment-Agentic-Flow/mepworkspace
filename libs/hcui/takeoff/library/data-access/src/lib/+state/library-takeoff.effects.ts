import { Injectable } from '@angular/core';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable()
export class LibraryTakeoffEffects {
  constructor(
    private actions$: Actions,
    private stateService: LibraryTakeoffDataAccessStateService,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentSelected, LibraryTakeoffAction.takeoffLibraryContent),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  recommendedContentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.takeoffRecommendedLibraryContent),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadRecommendedContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.takeoffRecommendedLibraryContent),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        return providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((content) => {
              return {
                ...content,
                itemProps: {
                  ...content.itemProps,
                  annotationGroup: action.annotationGroup,
                },
              };
            })
          );
      }),
      map((content) => LibraryTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentSelected, LibraryTakeoffAction.takeoffLibraryContent),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      }),
      map((content) => LibraryTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          count: !!action.content?.itemProps?.annotationGroup
            ? action.content?.itemProps?.annotationGroup?.annotations?.length
            : undefined,
          isLinked: !!action.content?.itemProps?.annotationGroup,
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            itemType: action.content.itemType,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturerName,
          },
        })
      )
    )
  );

  pricingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) => {
        const hasDiscountMultiplier = action.content.discountMultiplier != null;
        return CoreTakeoffAction.pricingLoaded({
          price: hasDiscountMultiplier ? action.content.netPrice: action.content.unitPrice,
          priceQuantity: action.content.priceQuantity,
        });
      })
    )
  );

  laborDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) => {
        const useCustomLabor = action.content.customLabor != null && action.content.laborType === LaborUnits.TrimbleLabor;
        return CoreTakeoffAction.laborLoaded({
          labor: useCustomLabor ? action.content.customLabor : action.content.laborHours,
          laborQuantity: action.content.laborQuantity,
          laborValues: action.content.laborValues,
        })
      })
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          catalog: state.contentCatalog as any,
          sizeString: state.itemSize,
          sizes: state.availableSizes.map((s) => s.size),
          componentProperties: {
            installationType: state.installationType,
            material: state.material,
            color: state.color,
            finish: state.finish,
          },
          priceOrigin: state.priceOrigin,
          discountMultiplier: state.discountMultiplier,
          unitPrice: state.unitPrice,
          laborOrigin: state.laborOrigin,
          laborType: state.laborType,
          customLabor: state.customLabor,
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );
}
