import { ContextSetting, CreateJobItemModel }  from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { SystemSetupPayload } from './picklists.reducer';
import { ItemService } from './../../item/services/item.service'
import { switchMap, map} from 'rxjs/operators';
import { PicklistsPartialState, PICKLISTS_FEATURE_KEY } from './picklists.reducer';
import { LoadPicklists, PicklistsLoaded, PicklistsLoadError, PicklistsActionTypes, LoadFlatSystems, FlatSystemsLoaded, FlatSystemsLoadError,
         TakeoffPicklistSelected, PartsLoaded, PartsLoadedError, CustomItemAdded, CreateNewBDItem, ItemSizeSelected, SelectedItemPriceLoaded,
         SelectedItemPriceLoadedError, ItemCustomSize, CustomSizeAdded, CustomSizeError, CreateSystem, CreateSystemCreated, CreateSystemCreateError,
         DeleteSystem, DeleteSystemDeleted, DeleteSystemDeleteError, LoadPicklistsForTenant, PicklistsLoadedForTenant, PicklistsLoadErrorForTenant,
          CreateNewJobItem,
          CreateNewItemError} from './picklists.actions';
import { TicksheetService } from '../../services/ticksheet.service';
import { LogsFacade } from '@hcworkspace/logger';
import * as ScheduleItemActions from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.actions';
import { PicklistsFacade } from './picklists.facade';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';

@Injectable()
export class PicklistsEffects {
  @Effect()
  loadPicklists$ = this.dataPersistence.fetch(PicklistsActionTypes.LoadPicklists, {
    run: (action: LoadPicklists, state: any) => {
    // Your custom REST 'load' logic goes here. For now just return an empty list...
      let curEstimate = state.estimates.estimateList.find(x => x.id == state.estimates.selectedId);
      return this.itemService.getEstimateSystemSetupForEstimate(state.estimates.selectedId, curEstimate ? curEstimate.industry : null).pipe(map (data =>  {
        return new PicklistsLoaded(data);
      }));
    },

    onError: (action: LoadPicklists, error) => {
      console.error('Error', error);
      return new PicklistsLoadError(error);
    }
  });
  @Effect()
  loadPicklistsForTenant$ = this.dataPersistence.fetch(PicklistsActionTypes.LoadPicklistsForTenant, {
    run: (action: LoadPicklistsForTenant, state: any) => {
      let curEstimate = state.estimates.estimateList.find(x => x.id == state.estimates.selectedId);
      return this.itemService.getEstimateTenantSetup(state.estimates.selectedId, curEstimate ? curEstimate.industry : null).pipe(
        map(data =>  {
          return new PicklistsLoadedForTenant(data);
        })
      );
    },

    onError: (action: LoadPicklistsForTenant, error) => {
      console.error('Error', error);
      return new PicklistsLoadErrorForTenant(error);
    }
  });
  @Effect()
  createConfigure$ = this.dataPersistence.pessimisticUpdate(PicklistsActionTypes.CreateSystem,
    {
      run: (action: CreateSystem, state: any) => {
        const systemSetupPayloadRec: SystemSetupPayload = {
          estimateId: state.estimates.selectedId,
          context: ContextSetting.Estimate,
          systems: action.payload
        }
        return this.itemService.saveEstimateSystemSetup(systemSetupPayloadRec).pipe(
          map(data => {
            this.scheduleItemsFacade.loadUnassignedScheduleItems();
            this.picklistsFacade.setIsModifyingSystem(false);
            return new CreateSystemCreated(data);
          })
        );
      },

      onError: (action: CreateSystem, error) => {
        console.error('Error', error);
        return new CreateSystemCreateError(error);
      }
    }
  );
  @Effect()
  deleteSystem$ = this.dataPersistence.pessimisticUpdate(
    PicklistsActionTypes.DeleteSystem,
    {
      run: (action: DeleteSystem , state: any) => {

        const systemSetupPayloadRec: SystemSetupPayload = {
          estimateId: state.estimates.selectedId,
          context:  ContextSetting.Estimate,
          systems: action.payload
        }
        return this.itemService.saveEstimateSystemSetup(systemSetupPayloadRec).pipe(
          switchMap( () => [
            new DeleteSystemDeleted (systemSetupPayloadRec.systems),
            ScheduleItemActions.loadUnassignedScheduleItems()
          ])
        )
      },
      onError: (action: DeleteSystem, error) => {
        console.error('Error', error);
        return new DeleteSystemDeleteError (error);
      }
    }
  );

  @Effect()
  loadedFlatSystems$ = this.dataPersistence.fetch(
    PicklistsActionTypes.LoadFlatSystems, {
      run: (action: LoadFlatSystems, state: any) => {
        return this.tickSheetService.getFlatSystems(state.estimates.selectedId).pipe( map (data => {
          return new FlatSystemsLoaded(data);
        }));
      },
      onError:(action: LoadFlatSystems, error) => {
        return new FlatSystemsLoadError(error);
      }
    }
  )

  @Effect()
  loadedParts$ = this.dataPersistence.fetch(PicklistsActionTypes.LoadPickListParts, {
      run: (action: TakeoffPicklistSelected, state: PicklistsPartialState) => {
        return this.tickSheetService.getPicklistParts(state.picklists.takeoffPicklistId).pipe( map (data => {
          return new PartsLoaded(data);
        }));
      },
      onError: (action: TakeoffPicklistSelected, error) => {
        return new PartsLoadedError(error);
      }
    });


  @Effect()
  createNewJobItem$ = this.dataPersistence.pessimisticUpdate( PicklistsActionTypes.CreateNewJobItem,
    {
      run: (action: CreateNewJobItem, state: any) => {
        const payload : CreateJobItemModel = {
          estimateId: state.estimates.selectedId,
          picklistId: state.picklists.takeoffPicklistId,
          itemName: action.payload.itemName,
          laborHours: action.payload.laborHours,
          unitPrice: action.payload.unitPrice,
          size: action.payload.size,
          shortDescription: action.payload.shortDescription,
          fittingEntryId: action.payload.fittingEntryId,
          luckinsManufacturerName: action.payload.luckinsManufacturerName,
          catalogueNumber: action.payload.catalogueNumber
        };
        return this.tickSheetService.addCustomItem(payload).pipe(
          map( customId => {
            this.logsFacade.saveLog('New item ' + action.payload.itemName + ' created', 'success');
            return new CustomItemAdded(customId);
          })
        )
      },
      onError: (action: CreateNewJobItem, error) => {
        console.error('Error', error);
        return new CreateNewItemError(error);
      }
    }
  );

  @Effect()
  createNewBDItem$ = this.dataPersistence.pessimisticUpdate( PicklistsActionTypes.CreateNewBDItem,
    {
      run: (action: CreateNewBDItem, state: any) => {
        return this.tickSheetService.addBDItem(action.payload, state.estimates.selectedId, state.picklists.takeoffPicklistId).pipe(
          map( fittingId => {
            this.logsFacade.saveLog('Building Data New item: fitting entry id ' + action.payload + ' created', 'success');
            return new CustomItemAdded(fittingId);
          })
        )
      },
      onError: (action: CreateNewBDItem, error) => {
        console.error('Error', error);
        return new CreateNewItemError(error);
      }
    }
  );

  @Effect()
  reloadParts$ = this.dataPersistence.fetch( PicklistsActionTypes.CustomItemAdded,
    {
      run:(action: CustomItemAdded, state: any) => {
        return this.tickSheetService.getPicklistParts(state.picklists.takeoffPicklistId).pipe( map (data => {
          return new PartsLoaded(data);
        }));
      },
      onError: (action: CustomItemAdded, error) => {
        console.error('Error', error);
        return new PartsLoadedError(error);
      }
    },
  )

  @Effect()
  loadCurrentItemPrice$ = this.dataPersistence.fetch( PicklistsActionTypes.ItemSizeSelected,
    {
      //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
      run: (action: ItemSizeSelected, state: any) => {
        const itemId = state.picklists.selectedTakeoffItemId;
        const estimateId = state.estimates.selectedId;
        // return new SelectedItemPriceLoaded(  {'fittingId': itemId, 'price': 1, 'labor': 1, 'itemSize': action.size, 'key': action.key}, action.size );

        return this.itemService.getFittingPricing(itemId, action.key, action.size, estimateId).pipe(map (data => {
          return new SelectedItemPriceLoaded(data, action.size);
        }));
      },
      onError: (action: ItemSizeSelected, error) => {
        console.error('Error', error);
        return new SelectedItemPriceLoadedError(error);
      }
    }
  )

  @Effect()
  customItemSize$ = this.dataPersistence.pessimisticUpdate( PicklistsActionTypes.ItemCustomSize,
    {
      //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
      run: (action: ItemCustomSize, state: any) => {
        action.payload.itemId = state.picklists.selectedTakeoffItemId;
        return this.itemService.addCustomsize(action.payload).pipe(map (data => {
          return new CustomSizeAdded(data, action.payload.itemId, action.payload.size);
        }));
      },
      onError: (action: ItemCustomSize, error) => {
        console.error('Error', error);
        return new CustomSizeError(error);
      }
    }
  )



  constructor(private tickSheetService: TicksheetService,
    private logsFacade: LogsFacade,
    private itemService: ItemService,
    private dataPersistence: DataPersistence<PicklistsPartialState>,
    private scheduleItemsFacade: ScheduleItemsFacade,
    private picklistsFacade: PicklistsFacade
    ) {}
}
