import * as ContentSearchActions from '@hcworkspace/shared/content-search/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType, createEffect } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map, switchMap, withLatestFrom, catchError } from 'rxjs/operators';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';

import {
  EstimatesActionTypes,
  LoadEstimate,
  EstimatesFacade,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded,
  LoadFinalPricingError,
} from '@hcworkspace/hcui/estimates/data-access';
import {
  CloseoutActionTypes,
  CloseoutService,
  LoadTotalLaborV1,
  LoadTotalLaborV2,
} from '@hcworkspace/hcui/closeout/data-access';

import {
  TakeoffActionTypes,
  CollapseTicksheetPanel,
  TakeoffSetCustomSize,
} from '@hcworkspace/hcui/takeoff/data-access';
import { of } from 'rxjs';
import { PicklistsActionTypes, CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import { RouterNavigationAction, ROUTER_NAVIGATION, ROUTER_REQUEST, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ApplyPricingUpdateSuccess, SummaryActionTypes } from '@hcworkspace/hcui/summary/data-access';
import { DrawingsFacade, SelectDrawing } from '@hcworkspace/hcui/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private closeoutService: CloseoutService,
    private estimatesFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade
  ) {}

  @Effect()
  navigateFromEstimateSelectedToDrawings$ = this.actions$.pipe(
    ofType(EstimatesActionTypes.EstimateSelected),
    switchMap(() => {
      return of(new CollapseTicksheetPanel(false));
    }),
    tap(() => {
      this.router.navigate(['drawings'], { state: { waitForResolver: true } });
    })
  );

  @Effect({ dispatch: false })
  navigateToEstimateSetup$ = this.actions$.pipe(
    filter(
      (action) =>
        action.type === EstimatesActionTypes.EstimateCreated || action.type === EstimatesActionTypes.EstimateDuplicated
    ),
    switchMapTo(this.licenseFacade.featureScheduleItems$),
    tap((scheduleItemsFeatureFlag) => {
      if (scheduleItemsFeatureFlag) {
        this.router.navigate(['estimate-setup/drawings'], { state: { waitForResolver: false } });
      } else {
        this.router.navigate(['drawings'], { state: { waitForResolver: false } });
      }
    })
  );

  @Effect()
  customSizeAdded$ = this.actions$.pipe(
    ofType(PicklistsActionTypes.CustomSizeAdded),
    map((action: CustomSizeAdded) => {
      return new TakeoffSetCustomSize(action.sizeId);
    })
  );

  @Effect({ dispatch: false })
  apiError$ = this.actions$.pipe(
    ofType(
      CloseoutActionTypes.ApiErrorCloseout,
      EstimatesActionTypes.ApiErrorEstimates,
      TakeoffActionTypes.ApiErrorTakeoff
    ),
    withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
    filter(([action, authed]) => authed === true),
    tap(([errorString, auth]: [any, boolean]) => {
      this.navigateApiError(errorString);
    })
  );

  @Effect()
  priceUpdateApplied$ = this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => new LoadEstimate(action.payload))
  );

  @Effect()
  activateEstimateTakeoff$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATION),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: true }))
  );

  // Select drawing on navigation to graphical-takeoff (avoid the error related to activeDrawing attribute on canvas not set)
  @Effect()
  selectDrawingGraphicalTakeoff$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATED),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    withLatestFrom(this.drawingFacade.selectedDrawing$, this.drawingFacade.allDrawings$),
    filter(([{ url }, selectedDrawing, allDrawings]) => {
      return url.startsWith('/graphical-takeoff') && !selectedDrawing && allDrawings?.length > 0;
    }),
    map(([url, selectedDrawing, drawings]) => {
      drawings = drawings.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
      // Put "No Drawing" at top of list
      const ndIndex = drawings.findIndex((drawing) => drawing.order === 1000000);
      if (ndIndex > -1) {
        drawings.unshift(drawings[ndIndex]);
        drawings.splice(ndIndex + 1, 1);
      }
      // Select first in list that's not "No drawing" otherwise choose "No Drawing"
      const selection = drawings[0].order === 1000000 && drawings.length > 1 ? 1 : 0;
      return new SelectDrawing(drawings[selection].id);
    })
  );

  @Effect()
  loadTotalLabor$ = this.actions$.pipe(
    ofType(CloseoutActionTypes.LoadTotalLabor),
    withLatestFrom(this.estimatesFacade.selectedEstimate$),
    map(([action, selectedEstimate]) => {
      if (selectedEstimate.version === 2) {
        return new LoadTotalLaborV2(selectedEstimate.id);
      }

      return new LoadTotalLaborV1(selectedEstimate.id);
    })
  );

  @Effect()
  deactivateEstimateTakeoff$ = this.actions$.pipe(
    ofType(ROUTER_REQUEST),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return !url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: false }))
  );

  @Effect()
  clearSearchContent$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATED),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    withLatestFrom(this.estimateTakeoffFacade.activated$),
    filter(([{ url }, activated]) => {
      return !url.startsWith('/estimate-takeoff') && activated === true;
    }),
    map(() => {
      return ContentSearchActions.cancelSearch();
    })
  );

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
    )
  );

  @Effect()
  loadEstimateFinalPricing$ = this.actions$.pipe(
    ofType(EstimatesActionTypes.LoadEstimateFinalPricing),
    switchMap((action: LoadEstimateFinalPricing) => {
      return this.closeoutService.getFinalPricing(action.payload).pipe(
        map((data) => {
          this.estimatesFacade.setFinalPricingCheckInProgress(false);
          if (data && data.footerProjectTotal > 0) {
            return new EstimateFinalPricingLoaded(true, action.payload);
          } else {
            return new EstimateFinalPricingLoaded(false, action.payload);
          }
        }),
        catchError((error) => {
          return of(new LoadFinalPricingError(error, action.payload));
        })
      );
    })
  );

  //add new clear actions on WbsActions
  handleEstimateLineItemCreationWithWbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.handleEstimateItemCreationWithWbs),
      map((action) => {
        if (action.node?.id != null) {
          //the selected tag exists
          return EstimateTakeoffActions.buildWbsMetadataForEstimateItemCreation({ item: action.item, node: action.node });
        } else if (action.node?.nodeName != null) {
          //when the selected tag doesn't exists, the tag will be created (new node creation), followed by adding the item to EstimateLineItem service
          return WbsActions.prepareNodeCreation({ nodeName: action.node.nodeName });
        }
        return EstimateTakeoffActions.createEstimateLineItem({ item: action.item });
      })
    )
  );

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
