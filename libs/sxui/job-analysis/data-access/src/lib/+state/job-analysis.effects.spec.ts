import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobAnalysisEffects } from './job-analysis.effects';

describe('JobAnalysisEffects', () => {
  let actions: Observable<Action>;
  let effects: JobAnalysisEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [JobAnalysisEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(JobAnalysisEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: JobAnalysisActions.initJobAnalysis() });

      const expected = hot('-a-|', { a: JobAnalysisActions.loadJobAnalysisSuccess({ jobAnalysis: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
