import { Injectable } from '@angular/core';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as CustomItemsTakeoffQuery from './custom-items-takeoff.selectors';
import * as createCustomItemPanelActions from './create-custom-item-panel/create-custom-item-panel.actions';
import * as customItemTakeoffPanelActions from './custom-items-takeoff-panel/custom-items-takeoff-panel.actions';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import { StateService } from '../application-services/state.service';

@Injectable()
export class CustomItemsTakeoffEffects {
  constructor(
    private actions$: Actions,
    private store: Store,
    private stateService: StateService,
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
      ofType(CustomItemsTakeoffSearchActions.recommendedContentSelected),
      map((action) => CoreTakeoffAction.contentLoadingForLinking({ catalog: action.content.catalog, itemId: action.content.itemId})
      )
    )
  );

  // loadRecommendedContent$ = createEffect(() =>
  // this.actions$.pipe(
  //   ofType(CustomItemsTakeoffSearchActions.recommendedContentSelected),
  //   withLatestFrom(this.stateService.contentProviders$),
  //   // tap(action => console.log(this.stateService.contentProviders$)),
  //   switchMap(([action, providers]) => {
  //     return providers.find((p) => p.providerKey === action.content.catalog).getContentDetails(action.content.itemId).pipe(
  //       map((content) => {
  //         return {
  //           ...content,
  //           itemProps: {
  //             ...content.itemProps,
  //             annotationGroup: action.annotationGroup,
  //           }
  //         }
  //       }));
  //   }),
  //   // tap(action => console.log(action)),
  //   map((action) =>
  //   CoreTakeoffAction.detailsLoaded({
  //     details: {
  //       catalog: action.catalog,
  //       catalogNumber: action.catalogNumber,
  //       description: action.itemDescription,
  //       itemId: action.itemId,
  //       measureType: action.measureType,
  //       manufacturer: "action.manufacturer",
  //     },
  //   })
  //   )
  //   // map((content) => CoreTakeoffAction.detailsLoaded ({ content }))
  //   // map((content) => CustomItemsTakeoffSearchActions.contentSelected ({ content }))
  //   ));

  loadRecommendedCustomItem$ = createEffect(() =>
  this.actions$.pipe(
    ofType(CustomItemsTakeoffSearchActions.recommendedContentSelected),
    withLatestFrom(this.store.select(CustomItemsTakeoffQuery.getCustomItemsTakeoffState)),
    map((action, state) =>
      CoreTakeoffAction.detailsLoaded({
        details: {
          // catalog: action.content.catalog,
          // catalogNumber: action.content.catalogNumber,
          // description: action.content.itemDescription,
          // itemId: action.content.itemId,
          // measureType: action.content.measureType,
          // manufacturer: action.content.manufacturer,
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

  pricingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffSearchActions.contentSelected),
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
      ofType(CustomItemsTakeoffSearchActions.contentSelected),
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
      ofType(createCustomItemPanelActions.takeoffCommitted,customItemTakeoffPanelActions.takeoffCommitted),
      withLatestFrom(this.store.select(CustomItemsTakeoffQuery.getCustomItemsTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          sizeString: state.contentSize,
          sizes: state.sizeDimensions,
          catalog: <Catalog>state.contentCatalog,
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );
}
