import { EstimateCreateModel } from './../create/create.model';
import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { JobState } from './jobs.reducer';
import { jobQuery } from './jobs.selectors';
import { LoadJob, JobLoaded, LoadAllJobs } from './jobs.actions';
//import { Entity } from '@hcworkspace/estimate';
 
@Injectable()
export class JobsFacade {
  loaded$ = this.store.select(jobQuery.getLoaded);
  allJob$ = this.store.select(jobQuery.getAllJobs);
  selectedJob$ = this.store.select(jobQuery.getSelectedJob);

  constructor(private store: Store<{ job: JobState }>) {}

  // loadAll(jobEntity: Entity) {
  //   this.store.dispatch(jobEntity);
  // }

  loadSingle(job: EstimateCreateModel){

    const values: Array<EstimateCreateModel> = [];
    values.push(job);
    this.store.dispatch(new LoadJob(values));
  }
  loadAll() {
    this.store.dispatch(new LoadAllJobs());
  }
}
