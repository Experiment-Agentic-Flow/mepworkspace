import { RestSystemService } from './../../../material/services/rest-system.service';
import { ConfigureFacade } from './../../material/configure/configure.facade';
import { RestConfigureService } from '../../material/configureservices/rest-configure.service';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap } from 'rxjs/operators'
import { EstimatesState } from './estimates.reducer';

import { RestEstimateService } from '../../estimates/estimatesservices/rest-estimate.service';
 
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes,
  CreateEstimate,
  EstimateCreated,
  EstimateDelete,
  EstimateDeleted,
  EstimateCreateError,
  EstimateDeleteError,
  EstimateSelected,
  SaveEstimates,
  SaveEstimatesError,
  EstimatesSaved,
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  EstimateSelectedError
} from './estimates.actions';
import { LoadConfigure } from '../../material/configure/configure.actions';


@Injectable()
export class EstimatesEffects {
  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (action: LoadEstimates, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.getEstimates().pipe(map (data => {
          return new EstimatesLoaded(data);
        }));
      },

      onError: (action: LoadEstimates, error) => {
        console.error('Error', error);
        return new EstimatesLoadError(error);
      }
    }
  );

  @Effect()
  createEstimate$ = this.dataPersistence.fetch(
    EstimatesActionTypes.CreateEstimate,
    {
      run: (action: CreateEstimate, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.createEstimate(action.payload).pipe( 
          map(data => {
            return new EstimateCreated(data);
          }
          ));
      },

      onError: (action: CreateEstimate, error) => {
        console.error('Error', error);
        return new EstimateCreateError(error);
      }
    }
  );


  @Effect()
  editEstimate$ = this.dataPersistence.fetch(EstimatesActionTypes.EditEstimate, {
    run: (action: EditEstimate, state: EstimatesState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      // devnote: https://medium.com/@amcdnl/dispatching-multiple-actions-from-ngrx-effects-c1447ceb6b22
      // devote: createEstimate handles save and update
      return this.restestimateService.createEstimate(action.payload).pipe( 
      switchMap(res => 
        [
          new EstimateEdited(),
          new EstimateSelected(res.id)//,
          //new LoadEstimates()
      ]));
    },
    onError: (action: EditEstimate, error) => {
      console.error('Error', error);
      return new EditEstimateError(error);
    }
  });

         

  @Effect()
  deleteEstimate$ = this.dataPersistence.fetch(
    EstimatesActionTypes.EstimateDelete,
    {
      run: (action: EstimateDelete, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.deleteEstimate(action.estimateId).pipe(
          map( data => {
            return new EstimateDeleted();
          })
        );
      },
      onError: (action: EstimateDelete, error) => {
        console.error('Error', error);
        return new EstimateDeleteError(error);
      }
    }
  );

  @Effect()
  saveEstimates$ = this.dataPersistence.fetch(EstimatesActionTypes.SaveEstimates, {
    run: (action: SaveEstimates, state: EstimatesState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list..
      return this.restestimateService.saveEstimates(action.payload).pipe( 
      map(res =>  {
        return new EstimatesSaved();
      }
      ));
    },
    onError: (action: SaveEstimates, error) => {
      console.error('Error', error);
      return new SaveEstimatesError(error);
    }
  });
  
  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EstimatesState>,
    private http: HttpClient,
    private restestimateService: RestEstimateService,
    private restConfigureService: RestConfigureService,
    private configureFacade: ConfigureFacade,
    private restSystemService: RestSystemService
  ) {}
}
