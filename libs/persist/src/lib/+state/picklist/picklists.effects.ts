import { CreateCustomItemModel } from '@hcworkspace/persist';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import {  SystemSetupPayload } from './picklists.reducer';
import { ItemService, EnvironmentEnum } from './../../item/services/item.service'
import { switchMap, map} from 'rxjs/operators';
import { PicklistsPartialState, PICKLISTS_FEATURE_KEY } from './picklists.reducer';
import { LoadPicklists, PicklistsLoaded, PicklistsLoadError, PicklistsActionTypes, LoadFlatSystems, FlatSystemsLoaded, FlatSystemsLoadError, TakeoffPicklistSelected, PartsLoaded, PartsLoadedError, CreateNewItem, CustomItemAdded, CreateNewItemError, CreateNewBDItem, ItemSizeSelected, SelectedItemPriceLoaded, SelectedItemPriceLoadedError, ItemCustomSize, CustomSizeAdded, CustomSizeError, CreateSystem, CreateSystemCreated, CreateSystemCreateError, DeleteSystem, DeleteSystemDeleted, DeleteSystemDeleteError, LoadPicklistsForTenant, PicklistsLoadedForTenant, PicklistsLoadErrorForTenant, CreateNewJobItem } from './picklists.actions';
import { TicksheetService } from '../../ticksheet/services/ticksheet.service';
import { ToastService } from '@hcworkspace/toast';


@Injectable()
export class PicklistsEffects {
  @Effect()
  loadPicklists$ = this.dataPersistence.fetch(PicklistsActionTypes.LoadPicklists, {
    // run: (action: LoadPicklists, state: PicklistsPartialState) => {
    //   // Your custom REST 'load' logic goes here. For now just return an empty list...
    //   return new PicklistsLoaded([]);
    // },
    run: (action: LoadPicklists, state: any) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.itemService.getEstimateSystemSetupForEstimate(state.estimates.selectedId).pipe(map (data =>  { 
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
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.itemService.getEstimateTenantSetup(state.estimates.selectedId).pipe(map (data =>  { 
        return new PicklistsLoadedForTenant(data);
      }));  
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
          context: EnvironmentEnum.estimate,
          systems: action.payload
        }
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.itemService.saveEstimateSystemSetup(systemSetupPayloadRec)
          .pipe(
            switchMap(data =>
              [
                new CreateSystemCreated(data),
              ]));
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
          context: EnvironmentEnum.estimate,
          systems: action.payload
        }
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.itemService.saveEstimateSystemSetup(systemSetupPayloadRec).pipe(
          map( _ => {
            return new DeleteSystemDeleted (systemSetupPayloadRec.systems);
          }
          ))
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
  createNewItem$ = this.dataPersistence.pessimisticUpdate( PicklistsActionTypes.CreateNewItem,
    {
      run: (action: CreateNewItem, state: any) => {
        return this.tickSheetService.addCustomItem(action.payload, state.estimates.selectedId, state.picklists.takeoffPicklistId).pipe(
          map( _ => {
            this.toastService.success('New item ' + action.payload.itemName + ' created');
            return new CustomItemAdded();
          })
        )
      },
      onError: (action: CreateNewItem, error) => {
        console.error('Error', error);
        return new CreateNewItemError(error);
      }
    }
  );

  @Effect() 
  createNewJobItem$ = this.dataPersistence.pessimisticUpdate( PicklistsActionTypes.CreateNewJobItem,
    {
      run: (action: CreateNewJobItem, state: any) => {
        const payload : CreateCustomItemModel = {
          estimateId: action.payload.estimateId,
          picklistId: state.picklists.takeoffPicklistId,
          itemName: action.payload.itemName,
          laborHours: action.payload.laborHours,
          unitPrice: action.payload.unitPrice,
          size: action.payload.size,
          shortDescription: action.payload.shortDescription,
          material: '',
          joint: '',
          product: '',
          manufacturer: ''
        };

        return this.tickSheetService.addCustomItem(payload, state.estimates.selectedId, state.picklists.takeoffPicklistId).pipe(
          map( _ => {
            this.toastService.success('New item ' + action.payload.itemName + ' created');
            return new CustomItemAdded();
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
          map( _ => {
            this.toastService.success('Building Data New item: fitting entry id ' + action.payload + ' created');
            return new CustomItemAdded();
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
        const itemId = state.picklists.selectedTakeoffItemId;
        const estimateId = state.estimates.selectedId;
        return this.itemService.addCustomsize(itemId, action.size, estimateId).pipe(map (data => {
          return new CustomSizeAdded(data, itemId);
        }));
      },
      onError: (action: ItemCustomSize, error) => {
        console.error('Error', error);      
        return new CustomSizeError(error);  
      }
    }
  )

 

  constructor(private actions$: Actions, 
    private tickSheetService: TicksheetService,
    private toastService: ToastService,    
    private itemService: ItemService,
    private dataPersistence: DataPersistence<PicklistsPartialState>) {}
}
