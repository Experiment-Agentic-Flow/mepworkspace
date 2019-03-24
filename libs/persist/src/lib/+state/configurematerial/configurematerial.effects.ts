import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { ConfigureMaterialState, ConfigureMaterialView } from './configurematerial.reducer';
import { map, switchMap } from 'rxjs/operators';
import { RestConfigureService } from '../../config/services/rest-configure.service';
 
 
import {
  LoadConfigureMaterialByEstimate,
  ConfigureMaterialLoadedByEstimate,
  ConfigureMaterialLoadByEstimateError,
  ConfigureMaterialActionTypes,
  CreateConfigureMaterial,
  ConfigureMaterialCreateError,
  ConfigureMaterialCreated,
  ConfigureMaterialCreatedError,
  ConfigureMaterialDelete,
  ConfigureMaterialDeleted,
  ConfigureMaterialDeleteError,
  ConfigureMaterialEdited,
  EditConfigureMaterial,
  EditConfigureMaterialError,
  LoadConfigureMaterialFlat,
  ConfigureMaterialLoadedFlat,
  LoadConfigureMaterialParts,
  ConfigureMaterialPartsLoaded,
  ConfigureMaterialPartsLoadError,
  ItemSizeSelected,
  SelectedItemPriceLoaded,
  SelectedItemPriceLoadedError,
 // CreateNewItem,
  CustomItemAdded,
  CreateNewItemError,
  ConfigureMaterialLoadedByContext,
  LoadConfigureMaterialByContext,
  ConfigureMaterialLoadByContextError,
  LoadConfigureItemByContext,
  ConfigureItemLoadByContextError,
  ConfigureItemLoadedByContext,
  ConfigureMaterialLoadErrorFlat,
  CreateNewBDItem,
  CreateNewBDItemError,
} from './configurematerial.actions';
import { TicksheetService } from '../../ticksheet/services/ticksheet.service';
import { ItemService } from '../../item/services/item.service';
import { ToastService } from '@hcworkspace/utils-common';


//TODO: need to map Configure to a ConfigureView acting as datacontract between restapi
//and mongo where the ConfigureView does not have the update bool attribute on it
@Injectable()
export class ConfigureEffects {
  configureList = new Array<ConfigureMaterialView>();
  @Effect()
  loadConfigure$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.LoadConfigureMaterialByEstimate,
    {
      run: (action: LoadConfigureMaterialByEstimate, state: ConfigureMaterialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureService.getConfigureMaterialsForEstimate(action.estimateId).pipe(map (data => {
          return new ConfigureMaterialLoadedByEstimate(data);
        }));
      },

      onError: (action: LoadConfigureMaterialByEstimate, error) => {
        console.error('Error', error);
        return new ConfigureMaterialLoadByEstimateError(error);
      }
    }
  );
  @Effect()
  loadConfigureMaterialByContext$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.LoadConfigureMaterialByContext,
    {
      run: (action: LoadConfigureMaterialByContext, state: ConfigureMaterialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureService.getConfigureMaterialsByContext(action.context).pipe(map (data => {
          return new ConfigureMaterialLoadedByContext(data);
        }));
      },

      onError: (action: LoadConfigureMaterialByContext, error) => {
        console.error('Error', error);
        return new ConfigureMaterialLoadByContextError(error);
      }
    }
  );
  @Effect()
  loadConfigureFlat$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.LoadConfigureMaterialFlat,
    {
      run: (action: LoadConfigureMaterialFlat, state: ConfigureMaterialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.tickSheetService.getConfiguredMaterials(action.estimateId).pipe(map (data => {
          return new ConfigureMaterialLoadedFlat(data);
        }));
      },

      onError: (action: LoadConfigureMaterialFlat, error) => {
        console.error('Error', error);
        return new ConfigureMaterialLoadErrorFlat(error);
      }
    }
  );

  @Effect()
  loadSystemMaterialParts$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.LoadConfigureMaterialParts, 
    {
      run: (action: LoadConfigureMaterialParts, state: any) => {
        return this.tickSheetService.getConfigureMaterialParts(action.id, state.estimates.selectedId).pipe(map (data => {
          return new ConfigureMaterialPartsLoaded(data);
        }));
      },
      onError: (action: LoadConfigureMaterialParts, error) => {
        console.error('Error', error);
        return new ConfigureMaterialPartsLoadError(error);
      }
    }
  )

  @Effect()
  loadConfigureItemByContext$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.LoadConfigureItemByContext, 
    {
      run: (action: LoadConfigureItemByContext, state: any) => {
        return this.restConfigureService.getConfigureItemsByContext(action.context).pipe(map (data => {
          return new ConfigureItemLoadedByContext(data);
        }));
      },
      onError: (action: LoadConfigureItemByContext, error) => {
        console.error('Error', error);
        return new ConfigureItemLoadByContextError(error);
      }
    }
  )

  @Effect()
  reloadSystemMaterialParts$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.CustomItemAdded,
    {
      run:(action: CustomItemAdded, state: any) => {
        return this.tickSheetService.getConfigureMaterialParts(state.configurematerial.selectedMaterialJointId, state.estimates.selectedId).pipe(map( data => {
          return new ConfigureMaterialPartsLoaded(data);
        }));
      },
      onError: (action: CustomItemAdded, error) => {
        console.error('Error', error);
        return new ConfigureMaterialPartsLoadError(error);
      }
    },

  )

  @Effect() 
  loadCurrentItemPrice$ = this.dataPersistence.fetch(
    ConfigureMaterialActionTypes.ItemSizeSelected,
    {
      //devnote: typed as 'any' because a BUG in nrwl means state can't be typed as ConfigureMaterialState 
      run: (action: ItemSizeSelected, state: any) => {
        const itemId = state.configurematerial.selectedTakeoffItemId;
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
  createConfigure$ = this.dataPersistence.pessimisticUpdate(ConfigureMaterialActionTypes.CreateConfigureMaterial,  
    {
      run: (action: CreateConfigureMaterial, state: ConfigureMaterialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureService.addConfigureMaterial(action.payload).pipe( 
          switchMap(data => 
            [
              new ConfigureMaterialCreated(data),
              //devnote: ticksheet needs the newly created system
              new LoadConfigureMaterialFlat(action.payload.estimateid)
          ]));
      },

      onError: (action: CreateConfigureMaterial, error) => {
        console.error('Error', error);
        return new ConfigureMaterialCreateError(error);
      }
    }
  );

  @Effect()
  editConfigure$ = this.dataPersistence.pessimisticUpdate(ConfigureMaterialActionTypes.EditConfigureMaterial, {
    run: (action: EditConfigureMaterial, state: ConfigureMaterialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      // devote: addConfigure handles save and update
      return this.restConfigureService.addConfigureMaterial(action.payload).pipe( 
        map( _ => 
          {
            return new ConfigureMaterialEdited();
          }
          
          
      ));
    },
    onError: (action: EditConfigureMaterial, error) => {
      console.error('Error', error);
      return new EditConfigureMaterialError(error);
    }
  });
  @Effect()
  deleteEstimate$ = this.dataPersistence.pessimisticUpdate(
    ConfigureMaterialActionTypes.ConfigureMaterialDelete,
    {
      run: (action: ConfigureMaterialDelete, state: ConfigureMaterialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureService.deleteConfigureMaterial(action.configureId).pipe(
          map( _ => {
            return new ConfigureMaterialDeleted(action.configureId);
          }
          ))
      },
      onError: (action: ConfigureMaterialDelete, error) => {
        console.error('Error', error);
        return new ConfigureMaterialDeleteError(error);
      }
    }
  );

  // @Effect() 
  // createNewItem$ = this.dataPersistence.pessimisticUpdate(
  //   ConfigureMaterialActionTypes.CreateNewItem,
  //   {
  //     run: (action: CreateNewItem, state: any) => {
  //       return this.restConfigureService.addCustomItem(action.payload, state.estimates.selectedId, state.configurematerial.selectedId, state.configurematerial.selectedMaterialJointId).pipe(
  //         map( _ => {
  //           this.toastService.success('New item ' + action.payload.name + ' created');
  //           return new CustomItemAdded();
  //         })
  //       )
  //     },
  //     onError: (action: CreateNewItem, error) => {
  //       console.error('Error', error);
  //       return new CreateNewItemError(error);
  //     }
  //   }

  // );
  // @Effect() 
  // createNewBDItem$ = this.dataPersistence.pessimisticUpdate(
  //   ConfigureMaterialActionTypes.CreateNewBDItem,
  //   {
  //     run: (action: CreateNewBDItem, state: any) => {
  //       return this.restConfigureService.addBDItem(action.fittingEntryId, state.estimates.selectedId, state.configurematerial.selectedId, state.configurematerial.selectedMaterialJointId).pipe(
  //         map( _ => {
  //           this.toastService.success('Building Data New item: fitting entry id ' + action.fittingEntryId + ' created');
  //           return new CustomItemAdded();
  //         })
  //       )
  //     },
  //     onError: (action: CreateNewBDItem, error) => {
  //       console.error('Error', error);
  //       return new CreateNewBDItemError(error);
  //     }
  //   }

  // );
  constructor(
    private dataPersistence: DataPersistence<ConfigureMaterialState>,
    private restConfigureService: RestConfigureService,
    private tickSheetService: TicksheetService,
    private itemService: ItemService,
    private toastService: ToastService
  ) {  }
}
