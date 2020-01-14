import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ScheduleItemEffects } from './schedule-items.effects';
import { Observable, BehaviorSubject, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
 
describe('Schedule Item Effects', () => {
  let store: MockStore<{ loggedIn: boolean }>;
  let actions$ = new ReplaySubject();
  
  const initialState = { schduleitems: {
    scheduleItems: [],
    scheduleItemTypes: []
  } };
 
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        ScheduleItemEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    })
  });

  describe('loadScheduleitems$', () => {
    it('should dispatch a load success with a payload of the items fetched from the server', () => {
      //actions = hot('-a-|', { a: new LoadScheduleitems() });
      //expect(effects.loadScheduleitems$).toBeObservable(hot('-a-|', { a: new ScheduleitemsLoaded([]) }));
    });
  });

});