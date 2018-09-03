import { EstimateCreateModel } from './../create/create.model';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { JobsEffects } from './jobs.effects';
import { JobsFacade } from './jobs.facade';

import { jobQuery } from './jobs.selectors';
import { LoadJob, JobLoaded } from './jobs.actions';
import {
  JobState,
  //Entity,
  initialState,
  jobsReducer
} from './jobs.reducer';
 
 

interface TestSchema {
  job: JobState;
}

describe('JobFacade', () => {
  let facade: JobsFacade;
  let store: Store<TestSchema>;
  let createJob;

  beforeEach(() => {
    createJob = (id: string, name = '', isDeleted: boolean,
    systemOfMeasurement: string,
    projectId: string,
    estimateid: string,
    estimatatorname: string,
    estimatatebegindate: Date,
  createdDate: Date,
modifiedDate: Date):EstimateCreateModel => ({
      // id,
      // name: name || `name-${id}`
      id, //uniqueid
      name,
      isDeleted,
      systemOfMeasurement,
      projectId,
      estimateid,
      estimatatorname,
      estimatatebegindate,
      createdDate, 
      modifiedDate
    });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('job', jobsReducer, {
            initialState
          }),
          EffectsModule.forFeature([JobsEffects])
        ],
        providers: [JobsFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(JobsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allJob$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allJob$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `JobLoaded` to manually submit list for state management
     */
    it('allJob$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allJob$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new JobLoaded([createJob('AAA'), createJob('BBB')])
        );

        list = await readFirst(facade.allJob$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
