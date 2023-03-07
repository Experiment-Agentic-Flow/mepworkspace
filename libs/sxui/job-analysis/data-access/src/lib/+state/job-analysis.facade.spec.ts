import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobAnalysisEffects } from './job-analysis.effects';
import { JobAnalysisFacade } from './job-analysis.facade';
import { JobAnalysisEntity } from './job-analysis.models';
import {
  JOB_ANALYSIS_FEATURE_KEY,
  JobAnalysisState,
  initialJobAnalysisState,
  jobAnalysisReducer,
} from './job-analysis.reducer';
import * as JobAnalysisSelectors from './job-analysis.selectors';

interface TestSchema {
  jobAnalysis: JobAnalysisState;
}

describe('JobAnalysisFacade', () => {
  let facade: JobAnalysisFacade;
  let store: Store<TestSchema>;
  const createJobAnalysisEntity = (id: string, name = ''): JobAnalysisEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(JOB_ANALYSIS_FEATURE_KEY, jobAnalysisReducer),
          EffectsModule.forFeature([JobAnalysisEffects]),
        ],
        providers: [JobAnalysisFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(JobAnalysisFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allJobAnalysis$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allJobAnalysis$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadJobAnalysisSuccess` to manually update list
     */
    it('allJobAnalysis$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allJobAnalysis$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        JobAnalysisActions.loadJobAnalysisSuccess({
          jobAnalysis: [createJobAnalysisEntity('AAA'), createJobAnalysisEntity('BBB')],
        })
      );

      list = await readFirst(facade.allJobAnalysis$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
