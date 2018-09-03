import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map } from 'rxjs/operators'
import { EstimatesState, Estimate } from './estimates.reducer';
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes
} from './estimates.actions';
import { RestEstimateService } from '../services/rest-estimate.service';

@Injectable()
export class EstimatesEffects {
  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (action: LoadEstimates, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...

     //   return this.http.get<Estimate[]>('http://localhost:49791/estimates/example/list').pipe{map};
        return this.restestimateService.getEstimates().pipe(map (data => {
          return new EstimatesLoaded(data);
        }));

        // const est: Estimate[] = [{
        //     id: '123',
        //     name: "newMockJob1",
        //     createdDate: new Date("1/1/2018"),
        //     modifiedDate: new Date("3/22/2018"),
        //     isDeleted: false,
        //     systemOfMeasurement: "imperial",
        //     projectId: "1",
        //     estimateid: "1",
        //     estimatatorname: "test",
        //     estimatatebegindate: new Date("3/22/2018")
        // },
        // {
        //   id: "345",
        //   name: "newMockJob1",
        //   createdDate: new Date("1/1/2018"),
        //   modifiedDate: new Date("3/22/2018"),
        //   isDeleted: false,
        //   systemOfMeasurement: "imperial",
        //   projectId: "1",
        //   estimateid: "1",
        //   estimatatorname: "test",
        //   estimatatebegindate: new Date("3/22/2018")
        // }]
      //  return new EstimatesLoaded(est);
      },

      onError: (action: LoadEstimates, error) => {
        console.error('Error', error);
        return new EstimatesLoadError(error);
      }
    }
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EstimatesState>,
    private http: HttpClient,
    private restestimateService: RestEstimateService
  ) {}
}
