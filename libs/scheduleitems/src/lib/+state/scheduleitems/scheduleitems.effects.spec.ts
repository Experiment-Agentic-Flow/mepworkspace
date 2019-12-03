import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { ScheduleitemsEffects } from './scheduleitems.effects';
import { LoadScheduleitems, ScheduleitemsLoaded } from './scheduleitems.actions';

describe('ScheduleitemsEffects', () => {
  let actions: Observable<any>;
  let effects: ScheduleitemsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [ScheduleitemsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(ScheduleitemsEffects);
  });

  describe('loadScheduleitems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadScheduleitems() });
      expect(effects.loadScheduleitems$).toBeObservable(hot('-a-|', { a: new ScheduleitemsLoaded([]) }));
    });
  });
});
