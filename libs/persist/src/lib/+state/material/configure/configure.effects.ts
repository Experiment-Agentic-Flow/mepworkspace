import { TicksheetService } from './../../../ticksheet/services/ticksheet.service';
//import { ConfigureView } from './../models/configure.model';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { RestConfigureService } from '../configureservices/rest-configure.service'
import { ConfigureState, Configure } from './configure.reducer';
 
import {
  LoadConfigure,
  ConfigureLoaded,
  ConfigureLoadError,
  ConfigureActionTypes,
  CreateConfigure,
  ConfigureCreated,
  ConfigureCreateError,
  ConfigureDelete,
  ConfigureDeleted,
  ConfigureDeleteError,
  ConfigureEdited,
  EditConfigure,
  EditConfigureError,
  LoadConfigureFlat,
  ConfigureLoadedFlat,
  LoadSystemMaterialParts,
  SystemMaterialPartsLoaded,
  SystemMaterialPartsLoadError
} from './configure.actions';
import { map, switchMap } from 'rxjs/operators';


//TODO: need to map Configure to a ConfigureView acting as datacontract between restapi
//and mongo where the ConfigureView does not have the update bool attribute on it
@Injectable()
export class ConfigureEffects {
  configureList = new Array<Configure>();
  @Effect()
  loadConfigure$ = this.dataPersistence.fetch(
    ConfigureActionTypes.LoadConfigure,
    {
      run: (action: LoadConfigure, state: ConfigureState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureServicve.getConfigures(action.estimateId).pipe(map (data => {
          return new ConfigureLoaded(data);
        }));
      },

      onError: (action: LoadConfigure, error) => {
        console.error('Error', error);
        return new ConfigureLoadError(error);
      }
    }
  );
  @Effect()
  loadConfigureFlat$ = this.dataPersistence.fetch(
    ConfigureActionTypes.LoadConfigureFlat,
    {
      run: (action: LoadConfigureFlat, state: ConfigureState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.tickSheetService.getConfiguredSystems(action.estimateId).pipe(map (data => {
          return new ConfigureLoadedFlat(data);
        }));
      },

      onError: (action: LoadConfigureFlat, error) => {
        console.error('Error', error);
        return new ConfigureLoadError(error);
      }
    }
  );

  @Effect()
  loadSystemMaterialParts$ = this.dataPersistence.fetch(
    ConfigureActionTypes.LoadSystemMaterialParts, 
    {
      run: (action: LoadSystemMaterialParts, state: ConfigureState) => {
        return this.tickSheetService.getSystemMaterialParts(action.id).pipe(map (data => {
          return new SystemMaterialPartsLoaded(data);
        }));
      },
      onError: (action: LoadSystemMaterialParts, error) => {
        console.error('Error', error);
        return new SystemMaterialPartsLoadError(error);
      }
    }
  )

  @Effect()
  createConfigure$ = this.dataPersistence.pessimisticUpdate(ConfigureActionTypes.CreateConfigure,  
    {
      run: (action: CreateConfigure, state: ConfigureState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureServicve.addConfigure(action.payload).pipe( 
          switchMap(data => 
            [
              new ConfigureCreated(data),
              //devnote: ticksheet needs the newly created system
              new LoadConfigureFlat(action.payload.estimateid)
          ]));
      },

      onError: (action: CreateConfigure, error) => {
        console.error('Error', error);
        return new ConfigureCreateError(error);
      }
    }
  );

  @Effect()
  editConfigure$ = this.dataPersistence.pessimisticUpdate(ConfigureActionTypes.EditConfigure, {
    run: (action: EditConfigure, state: ConfigureState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      // devote: addConfigure handles save and update
      return this.restConfigureServicve.addConfigure(action.payload).pipe( 
        map(data => 
          {
            return new ConfigureEdited();
          }
          
          
      ));
    },
    onError: (action: EditConfigure, error) => {
      console.error('Error', error);
      return new EditConfigureError(error);
    }
  });

  @Effect()
  deleteEstimate$ = this.dataPersistence.fetch(
    ConfigureActionTypes.ConfigureDelete,
    {
      run: (action: ConfigureDelete, state: ConfigureState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restConfigureServicve.deleteConfigure(action.configureId).pipe(
          map( data => {
            return new ConfigureDeleted();
          }
          ))
      },
      onError: (action: ConfigureDelete, error) => {
        console.error('Error', error);
        return new ConfigureDeleteError(error);
      }
    }
  );
  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ConfigureState>,
    private restConfigureServicve: RestConfigureService,
    private tickSheetService: TicksheetService
  ) {
     


  }
}
