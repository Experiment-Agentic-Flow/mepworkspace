import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { switchMap, map } from 'rxjs/operators';
import { PicklistsPartialState } from './picklists.reducer';
import * as PicklistsActions from './picklists.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { PicklistsFacade } from './picklists.facade';
import { ScheduleItemsFacade, loadUnassignedScheduleItems } from '@hcworkspace/schedule-items';
import { PicklistService } from '../services/picklist.service';
import { SystemSetupPayload } from '../models/system-setup-payload.model';
import { CreateJobItemModel } from '../models/create-job-item.model';
import { ContextSetting } from '../models/context-setting.model';

@Injectable()
export class PicklistsEffects {
  @Effect()
  loadPicklists$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.LoadPicklists, {
    run: (action: PicklistsActions.LoadPicklists, state: any) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      const curEstimate = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId);
      return this.picklistService
        .getEstimateSystemSetupForEstimate(state.estimates.selectedId, curEstimate ? curEstimate.industry : null)
        .pipe(
          map(data => {
            return new PicklistsActions.PicklistsLoaded(data);
          })
        );
    },

    onError: (action: PicklistsActions.LoadPicklists, error) => {
      console.error('Error', error);
      return new PicklistsActions.PicklistsLoadError(error);
    }
  });
  @Effect()
  loadPicklistsForTenant$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.LoadPicklistsForTenant, {
    run: (action: PicklistsActions.LoadPicklistsForTenant, state: any) => {
      const curEstimate = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId);
      return this.picklistService
        .getEstimateTenantSetup(state.estimates.selectedId, curEstimate ? curEstimate.industry : null)
        .pipe(
          map(data => {
            return new PicklistsActions.PicklistsLoadedForTenant(data);
          })
        );
    },

    onError: (action: PicklistsActions.LoadPicklistsForTenant, error) => {
      console.error('Error', error);
      return new PicklistsActions.PicklistsLoadErrorForTenant(error);
    }
  });
  @Effect()
  createConfigure$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.CreateSystem, {
    run: (action: PicklistsActions.CreateSystem, state: any) => {
      const systemSetupPayloadRec: SystemSetupPayload = {
        estimateId: state.estimates.selectedId,
        context: ContextSetting.Estimate,
        systems: action.payload
      };
      return this.picklistService.saveEstimateSystemSetup(systemSetupPayloadRec).pipe(
        map(data => {
          this.scheduleItemsFacade.loadUnassignedScheduleItems();
          this.picklistsFacade.setIsModifyingSystem(false);
          return new PicklistsActions.CreateSystemCreated(data);
        })
      );
    },

    onError: (action: PicklistsActions.CreateSystem, error) => {
      console.error('Error', error);
      return new PicklistsActions.CreateSystemCreateError(error);
    }
  });
  @Effect()
  deleteSystem$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.DeleteSystem, {
    run: (action: PicklistsActions.DeleteSystem, state: any) => {
      const systemSetupPayloadRec: SystemSetupPayload = {
        estimateId: state.estimates.selectedId,
        context: ContextSetting.Estimate,
        systems: action.payload
      };
      return this.picklistService
        .saveEstimateSystemSetup(systemSetupPayloadRec)
        .pipe(
          switchMap(() => [
            new PicklistsActions.DeleteSystemDeleted(systemSetupPayloadRec.systems),
            loadUnassignedScheduleItems()
          ])
        );
    },
    onError: (action: PicklistsActions.DeleteSystem, error) => {
      console.error('Error', error);
      return new PicklistsActions.DeleteSystemDeleteError(error);
    }
  });

  @Effect()
  loadedFlatSystems$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.LoadFlatSystems, {
    run: (action: PicklistsActions.LoadFlatSystems, state: any) => {
      return this.picklistService.getFlatSystems(state.estimates.selectedId).pipe(
        map(data => {
          return new PicklistsActions.FlatSystemsLoaded(data);
        })
      );
    },
    onError: (action: PicklistsActions.LoadFlatSystems, error) => {
      return new PicklistsActions.FlatSystemsLoadError(error);
    }
  });

  @Effect()
  loadedParts$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.LoadPickListParts, {
    run: (action: PicklistsActions.TakeoffPicklistSelected, state: PicklistsPartialState) => {
      return this.picklistService.getPicklistParts(state.picklists.takeoffPicklistId).pipe(
        map(data => {
          return new PicklistsActions.PartsLoaded(data);
        })
      );
    },
    onError: (action: PicklistsActions.TakeoffPicklistSelected, error) => {
      return new PicklistsActions.PartsLoadedError(error);
    }
  });

  @Effect()
  createNewJobItem$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.CreateNewJobItem, {
    run: (action: PicklistsActions.CreateNewJobItem, state: any) => {
      const payload: CreateJobItemModel = {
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
      return this.picklistService.addCustomItem(payload).pipe(
        map(customId => {
          this.logsFacade.saveLog('New item ' + action.payload.itemName + ' created', 'success');
          return new PicklistsActions.CustomItemAdded(customId);
        })
      );
    },
    onError: (action: PicklistsActions.CreateNewJobItem, error) => {
      console.error('Error', error);
      return new PicklistsActions.CreateNewItemError(error);
    }
  });

  @Effect()
  createNewBDItem$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.CreateNewBDItem, {
    run: (action: PicklistsActions.CreateNewBDItem, state: any) => {
      return this.picklistService
        .addBDItem(action.payload, state.estimates.selectedId, state.picklists.takeoffPicklistId)
        .pipe(
          map(fittingId => {
            this.logsFacade.saveLog(
              'Building Data New item: fitting entry id ' + action.payload + ' created',
              'success'
            );
            return new PicklistsActions.CustomItemAdded(fittingId);
          })
        );
    },
    onError: (action: PicklistsActions.CreateNewBDItem, error) => {
      console.error('Error', error);
      return new PicklistsActions.CreateNewItemError(error);
    }
  });

  @Effect()
  createNewTopazItem$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.CreateNewTopazItem, {
    run: (action: PicklistsActions.CreateNewTopazItem, state: any) => {
      // action.payload.estimateId = state.estimates.selectedId;
      // action.payload.picklistId = state.picklists.takeoffPicklistId;
      return this.picklistService
        .addTopazItem(action.payload)
        .pipe(
          map(fittingId => {
            this.logsFacade.saveLog(
              'Topaz New item: fitting entry id ' + action.payload + ' created',
              'success'
            );
            return new PicklistsActions.CustomItemAdded(fittingId);
          })
        );
    },
    onError: (action: PicklistsActions.CreateNewTopazItem, error) => {
      console.error('Error', error);
      return new PicklistsActions.CreateNewItemError(error);
    }
  });

  @Effect()
  reloadParts$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.CustomItemAdded, {
    run: (action: PicklistsActions.CustomItemAdded, state: any) => {
      return this.picklistService.getPicklistParts(state.picklists.takeoffPicklistId).pipe(
        map(data => {
          return new PicklistsActions.PartsLoaded(data);
        })
      );
    },
    onError: (action: PicklistsActions.CustomItemAdded, error) => {
      console.error('Error', error);
      return new PicklistsActions.PartsLoadedError(error);
    }
  });

  @Effect()
  loadCurrentItemPrice$ = this.dataPersistence.fetch(PicklistsActions.PicklistsActionTypes.ItemSizeSelected, {
    //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
    run: (action: PicklistsActions.ItemSizeSelected, state: any) => {
      const itemId = state.picklists.selectedTakeoffItemId;
      const estimateId = state.estimates.selectedId;
      
      return this.picklistService.getFittingPricing(itemId, action.key, action.size, estimateId).pipe(
        map(data => {
          return new PicklistsActions.SelectedItemPriceLoaded(data, action.size);
        })
      );
    },
    onError: (action: PicklistsActions.ItemSizeSelected, error) => {
      console.error('Error', error);
      return new PicklistsActions.SelectedItemPriceLoadedError(error);
    }
  });

  @Effect()
  customItemSize$ = this.dataPersistence.pessimisticUpdate(PicklistsActions.PicklistsActionTypes.ItemCustomSize, {
    //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState
    run: (action: PicklistsActions.ItemCustomSize, state: any) => {
      action.payload.itemId = state.picklists.selectedTakeoffItemId;
      return this.picklistService.addCustomsize(action.payload).pipe(
        map(data => {
          return new PicklistsActions.CustomSizeAdded(data, action.payload.itemId);
        })
      );
    },
    onError: (action: PicklistsActions.ItemCustomSize, error) => {
      console.error('Error', error);
      return new PicklistsActions.CustomSizeError(error);
    }
  });

  constructor(
    private logsFacade: LogsFacade,
    private picklistService: PicklistService,
    private dataPersistence: DataPersistence<PicklistsPartialState>,
    private scheduleItemsFacade: ScheduleItemsFacade,
    private picklistsFacade: PicklistsFacade
  ) {}
}
