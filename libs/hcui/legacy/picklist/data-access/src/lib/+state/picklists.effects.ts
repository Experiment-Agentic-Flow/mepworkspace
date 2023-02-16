import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetch, pessimisticUpdate } from '@nrwl/angular';
import { switchMap, map, withLatestFrom } from 'rxjs/operators';
import { PicklistsPartialState } from './picklists.reducer';
import * as PicklistsActions from './picklists.actions';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { PicklistsFacade } from './picklists.facade';
import { PicklistService } from '../services/picklist.service';
import { SystemSetupPayload } from '../models/system-setup-payload.model';
import { CreateJobItemModel } from '../models/create-job-item.model';
import { ContextSetting } from '../models/context-setting.model';

@Injectable()
export class PicklistsEffects {
  loadPicklists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.LoadPicklists),
      withLatestFrom(this.picklistsPartialStateStore$),
      fetch({
        run: (action: PicklistsActions.LoadPicklists, state: any) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          const curEstimate = state.estimates.estimateList.find((x) => x.id === state.estimates.selectedId);
          return this.picklistService
            .getEstimateSystemSetupForEstimate(state.estimates.selectedId, curEstimate ? curEstimate.industry : null)
            .pipe(
              map((data) => {
                return new PicklistsActions.PicklistsLoaded(data);
              })
            );
        },

        onError: (action: PicklistsActions.LoadPicklists, error) => {
          return new PicklistsActions.PicklistsLoadError(error);
        },
      })
    )
  );

  loadPicklistsForTenant$ = createEffect(() =>
      this.actions$.pipe(
        ofType(PicklistsActions.PicklistsActionTypes.LoadPicklistsForTenant),
        withLatestFrom(this.picklistsPartialStateStore$),
        fetch({
          run: (action: PicklistsActions.LoadPicklistsForTenant, state: any) => {
            const curEstimate = state.estimates.estimateList.find((x) => x.id === state.estimates.selectedId);
            return this.picklistService.getEstimateTenantSetup(state.estimates.selectedId, curEstimate.industry).pipe(
              map((data) => {
                return new PicklistsActions.PicklistsLoadedForTenant(data);
              })
            );
          },

          onError: (action: PicklistsActions.LoadPicklistsForTenant, error) => {
            return new PicklistsActions.PicklistsLoadErrorForTenant(error);
          },
        })
     )
  );

  createConfigure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.CreateSystem),
      withLatestFrom(this.picklistsPartialStateStore$),
      pessimisticUpdate({
        run: (action: PicklistsActions.CreateSystem, state: any) => {
          const systemSetupPayloadRec: SystemSetupPayload = {
            estimateId: state.estimates.selectedId,
            context: ContextSetting.Estimate,
            systems: action.payload,
          };
          return this.picklistService.saveEstimateSystemSetup(systemSetupPayloadRec).pipe(
            map((data) => {
              this.picklistsFacade.setIsModifyingSystem(false);
              return new PicklistsActions.CreateSystemCreated(data);
            })
          );
        },

        onError: (action: PicklistsActions.CreateSystem, error) => {
          return new PicklistsActions.CreateSystemCreateError(error);
        },
      })
    )
  );

  deleteSystem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.DeleteSystem),
      withLatestFrom(this.picklistsPartialStateStore$),
      pessimisticUpdate({
        run: (action: PicklistsActions.DeleteSystem, state: any) => {
          const systemSetupPayloadRec: SystemSetupPayload = {
            estimateId: state.estimates.selectedId,
            context: ContextSetting.Estimate,
            systems: action.payload,
          };
          return this.picklistService
            .saveEstimateSystemSetup(systemSetupPayloadRec)
            .pipe(switchMap(() => [new PicklistsActions.DeleteSystemDeleted(systemSetupPayloadRec.systems)]));
        },
        onError: (action: PicklistsActions.DeleteSystem, error) => {
          return new PicklistsActions.DeleteSystemDeleteError(error);
        },
      })
    )
  );

  loadedFlatSystems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.LoadFlatSystems),
      withLatestFrom(this.picklistsPartialStateStore$),
      fetch({
        run: (action: PicklistsActions.LoadFlatSystems, state: any) => {
          return this.picklistService.getFlatSystems(state.estimates.selectedId).pipe(
            map((data) => {
              return new PicklistsActions.FlatSystemsLoaded(data);
            })
          );
        },
        onError: (action: PicklistsActions.LoadFlatSystems, error) => {
          return new PicklistsActions.FlatSystemsLoadError(error);
        },
      })
    )
  );

  loadedParts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.LoadPickListParts),
      withLatestFrom(this.picklistsPartialStateStore$),
      fetch({
        run: (action: PicklistsActions.LoadPickListParts, state: PicklistsPartialState) => {
          return this.picklistService.getPicklistParts(state.picklists.takeoffPicklistId).pipe(
            map((data) => {
              return new PicklistsActions.PartsLoaded(data);
            })
          );
        },
        onError: (action: PicklistsActions.LoadPickListParts, error) => {
          return new PicklistsActions.PartsLoadedError(error);
        },
      })
    )
  );

  createNewJobItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.CreateNewJobItem),
      withLatestFrom(this.picklistsPartialStateStore$),
      pessimisticUpdate({
        run: (action: PicklistsActions.CreateNewJobItem, state: any) => {
          const {
            itemName,
            laborHours,
            unitPrice,
            size,
            shortDescription,
            fittingEntryId,
            luckinsManufacturerName,
            catalogueNumber,
            catalog,
            product,
            pricePerUnit,
            materialName,
          } = action.payload;

          const payload: CreateJobItemModel = {
            estimateId: state.estimates.selectedId,
            picklistId: state.picklists.takeoffPicklistId,
            itemName,
            laborHours,
            unitPrice,
            size,
            shortDescription,
            fittingEntryId,
            luckinsManufacturerName,
            catalogueNumber,
            catalog,
            product,
            pricePerUnit,
            materialName,
          };
          return this.picklistService.addCustomItem(payload).pipe(
            map((customId) => {
              this.logsFacade.saveLog('New item ' + action.payload.itemName + ' created', 'success');
              return new PicklistsActions.CustomItemAdded(customId);
            })
          );
        },
        onError: (action: PicklistsActions.CreateNewJobItem, error) => {
          return new PicklistsActions.CreateNewItemError(error);
        },
      })
    )
  );

  createNewBDItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.CreateNewBDItem),
      withLatestFrom(this.picklistsPartialStateStore$),
      pessimisticUpdate({
        run: (action: PicklistsActions.CreateNewBDItem, state: any) => {
          return this.picklistService
            .addBDItem(action.payload, state.estimates.selectedId, state.picklists.takeoffPicklistId)
            .pipe(
              map((fittingId) => {
                this.logsFacade.saveLog(
                  'Building Data New item: fitting entry id ' + action.payload + ' created',
                  'success'
                );
                return new PicklistsActions.CustomItemAdded(fittingId);
              })
            );
        },
        onError: (action: PicklistsActions.CreateNewBDItem, error) => {
          return new PicklistsActions.CreateNewItemError(error);
        },
      })
    )
  );

  reloadParts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.CustomItemAdded),
      withLatestFrom(this.picklistsPartialStateStore$),
      fetch({
        run: (action: PicklistsActions.CustomItemAdded, state: any) => {
          return this.picklistService.getPicklistParts(state.picklists.takeoffPicklistId).pipe(
            map((data) => {
              return new PicklistsActions.PartsLoaded(data);
            })
          );
        },
        onError: (action: PicklistsActions.CustomItemAdded, error) => {
          return new PicklistsActions.PartsLoadedError(error);
        },
      })
    )
  );

  loadCurrentItemPrice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.ItemSizeSelected),
      withLatestFrom(this.picklistsPartialStateStore$),
      fetch({
        //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
        run: (action: PicklistsActions.ItemSizeSelected, state: any) => {
          const itemId = state.picklists.selectedTakeoffItemId;
          const estimateId = state.estimates.selectedId;

          return this.picklistService.getFittingPricing(itemId, action.key, action.size, estimateId).pipe(
            map((data) => {
              return new PicklistsActions.SelectedItemPriceLoaded(data, action.size);
            })
          );
        },
        onError: (action: PicklistsActions.ItemSizeSelected, error) => {
          return new PicklistsActions.SelectedItemPriceLoadedError(error);
        },
      })
    )
  );

  customItemSize$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActions.PicklistsActionTypes.ItemCustomSize),
      withLatestFrom(this.picklistsPartialStateStore$),
      pessimisticUpdate({
        //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
        run: (action: PicklistsActions.ItemCustomSize, state: any) => {
          action.payload.itemId = state.picklists.selectedTakeoffItemId;
          return this.picklistService.addCustomsize(action.payload).pipe(
            map((data) => {
              return new PicklistsActions.CustomSizeAdded(data, action.payload.itemId, action.payload.size);
            })
          );
        },
        onError: (action: PicklistsActions.ItemCustomSize, error) => {
          return new PicklistsActions.CustomSizeError(error);
        },
      })
    )
  );

  constructor(
    private logsFacade: LogsFacade,
    private picklistService: PicklistService,
    private picklistsPartialStateStore$: Store<PicklistsPartialState>,
    private actions$: Actions,
    private picklistsFacade: PicklistsFacade
  ) {}
}
