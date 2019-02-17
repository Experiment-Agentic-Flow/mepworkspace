import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { PicklistsPartialState, SystemSetupPayload } from './picklists.reducer';
import { LoadPicklists, PicklistsLoaded, PicklistsLoadError, PicklistsActionTypes, CreateSystem, 
  CreateSystemCreateError, CreateSystemCreated,
  DeleteSystem, DeleteSystemDeleted, DeleteSystemDeleteError } from './picklists.actions';
import { ItemService, EnvironmentEnum } from './../../item/services/item.service'
import { switchMap, map} from 'rxjs/operators';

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

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<PicklistsPartialState>,
    private itemService: ItemService) { }
}
