import { EstimateCreateModel } from './../create/create.model';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { JobState } from './jobs.reducer';
import {
  LoadJob,
  JobLoaded,
  JobLoadError,
  JobActionTypes,
  LoadAllJobs
} from './jobs.actions';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../environments/environment';
import { Entity } from '@hcworkspace/authenticate';


@Injectable()
export class JobsEffects {
  newJob: EstimateCreateModel;
  public jobUri = environment.jobUri;
  @Effect()
  loadJob$ = this.dataPersistence.fetch(
    JobActionTypes.LoadJob,
    {
      run: (action: LoadJob, state: JobState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...

        const NEW_JOB: EstimateCreateModel =
          {
            id: "",
            name: "newMockJob1",
            createdDate: new Date("1/1/2018"),
            modifiedDate: new Date("3/22/2018"),
            isDeleted: false,
            systemOfMeasurement: "imperial",
            projectId: "1",
            estimateid: "1",
            estimatatorname: "test",
            estimatatebegindate: new Date("3/22/2018")
          }

        // action.payload.forEach(element => {
        //    this.newJob = new EstimateCreateModel();
        //    this.newJob.id = element.id;
        //    this.newJob.estimateid = element.estimateid;
        //    this.newJob.estimatatorname = element.estimatatorname;
        //    this.newJob.isDeleted = element.isDeleted;
        //    this.newJob.projectId = element.projectId;
        //    this.newJob.systemOfMeasurement = element.systemOfMeasurement;
        //    this.newJob.estimatatebegindate = element.estimatatebegindate;
        //  });
        //return this.http.post(this.jobUri + '/job',  NEW_JOB).map(data =>  {
        return this.http.post(this.jobUri + '/job', action.payload[0]).map((p: EstimateCreateModel) => {

          console.log('Post request completed')
          const values: Array<EstimateCreateModel> = [];
          values.push(action.payload[0]);
          return new JobLoaded(values);
        });

      },
      onError: (action: LoadJob, error) => {
        console.error('Error', error);
        return new JobLoadError(error);
      }
    }
  );


  @Effect()
  loadAllJobs$ = this.dataPersistence.fetch(JobActionTypes.LoadAllJobs, {
    run: (action: LoadAllJobs, state: JobState) => {
      return new JobLoaded([
        {
          id: "",
            name: "newMockJob1",
            createdDate: new Date("1/1/2018"),
            modifiedDate: new Date("3/22/2018"),
            isDeleted: false,
            systemOfMeasurement: "imperial",
            projectId: "1",
            estimateid: "1",
            estimatatorname: "test",
            estimatatebegindate: new Date("3/22/2018")
        },
        {
          id: "",
            name: "newMockJob2",
            createdDate: new Date("1/1/2018"),
            modifiedDate: new Date("3/22/2018"),
            isDeleted: false,
            systemOfMeasurement: "imperial",
            projectId: "1",
            estimateid: "1",
            estimatatorname: "test",
            estimatatebegindate: new Date("3/22/2018")
        }
      ]);
    },

    onError: (action: LoadAllJobs, error) => {
      console.error('Error', error);
      return new JobLoadError(error);
    }
  });
  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<JobState>,
    private http: HttpClient
  ) { }
}
