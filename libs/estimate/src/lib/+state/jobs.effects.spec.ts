import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { JobsEffects } from './jobs.effects';
import { LoadJob, JobLoaded } from './jobs.actions';

describe('JobEffects', () => {
  let actions: Observable<any>;
  let effects: JobsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        JobsEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(JobsEffects);
  });

  describe('loadJob$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadJob() });
      expect(effects.loadJob$).toBeObservable(
        hot('-a-|', { a: new JobLoaded([]) })
      );
    });
  });
});
