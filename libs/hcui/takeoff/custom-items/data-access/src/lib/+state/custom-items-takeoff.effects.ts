import { Injectable } from '@angular/core';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import * as createCustomItemPanelActions from './create-custom-item-panel/create-custom-item-panel.actions';
import * as customItemTakeoffPanelActions from './custom-items-takeoff-panel/custom-items-takeoff-panel.actions';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import * as CustomItemsTakeoffQuery from './custom-items-takeoff.selectors';

@Injectable()
export class CustomItemsTakeoffEffects {
  constructor(
    private actions$: Actions,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.contentSelected),
      map((action) =>
        CoreTakeoffAction.contentLoading({ catalog: action.content.catalog, itemId: action.content.itemId })
      )
    )
  );

  createCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.createCustomItem),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: Catalog.Custom, itemId: '' }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.contentSelected),
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturer,
          },
        })
      )
    )
  );

  loadContentCreateCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.createCustomItem),
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: Catalog.Custom,
            catalogNumber: '',
            description: '',
            itemId: '',
            measureType: ItemMeasureType.Count,
            manufacturer: '',
            itemType: '',
          },
        })
      )
    )
  );

  loadingRecommendedCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.recommendedContentSelected),
      map((action) =>
        CoreTakeoffAction.contentLoading({ catalog: action.content.catalog, itemId: action.content.itemId })
      )
    )
  );

  loadRecommendedCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.recommendedContentSelected),
      // Delay to ensure isAnyFormControlInvalid$ enables the takeoff panel form commit button when valid
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          count: !!action.annotationCount ? action.annotationCount : undefined,
          length: undefined,
          isLinked: !!action.annotationCount,
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturer,
          },
        })
      )
    )
  );

  pricingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.contentSelected, CustomItemsTakeoffAction.recommendedContentSelected),
      // Delay to ensure price is loaded after details are loaded
      //delay(100),
      map((action) =>
        CoreTakeoffAction.pricingLoaded({
          price: action.content.unitPrice,
          priceQuantity: action.content.priceQuantity,
        })
      )
    )
  );

  laborDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.contentSelected, CustomItemsTakeoffAction.recommendedContentSelected),
      // Delay to ensure labor is loaded after details are loaded
      //delay(100),
      map((action) =>
        CoreTakeoffAction.laborLoaded({
          labor: action.content.labor,
          laborQuantity: action.content.laborQuantity,
        })
      )
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createCustomItemPanelActions.takeoffCommitted, customItemTakeoffPanelActions.takeoffCommitted),
      withLatestFrom(this.store.select(CustomItemsTakeoffQuery.getCustomItemsTakeoffState)),
      map(([action, state]) => {
        const line: Partial<EstimateLineItem> = {
          sizeString: state.contentSize,
          sizes: state.sizeDimensions,
          catalog: <Catalog>state.contentCatalog,
          drawingId: action.annotationGroups?.[0]?.drawingId, // The line item will use the drawingId from the annotation group if available
        };
        return TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: line,
          annotationGroups: action?.annotationGroups,
        });
      })
    )
  );
}
