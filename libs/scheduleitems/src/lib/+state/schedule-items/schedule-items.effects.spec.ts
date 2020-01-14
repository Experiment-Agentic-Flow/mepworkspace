import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ScheduleItemEffects } from './schedule-items.effects';
import { Observable, BehaviorSubject, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ScheduleItemActions from './schedule-items.actions';
 
describe('Schedule Item Effects', () => {
  let store: MockStore<{ loggedIn: boolean }>;
  let actions$ = new ReplaySubject();
  
  const initialState = { schduleitems: {
    scheduleItems: [],
    scheduleItemTypes: []
  } };
 
  beforeEach(() => {
    actions$ = new ReplaySubject();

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

  describe('loadScheduleItems$', () => {
    it('should emit a load success with a payload of the items fetched from the server', () => {
      const subject = <ScheduleItemEffects>TestBed.get(ScheduleItemEffects);
      
      const emits = [];
      subject.loadScheduleItems$.subscribe((action)=> {
        emits.push(action);
      });

      //Act
      actions$.next(ScheduleItemActions.loadScheduleItems());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemsLoadSuccess([]));
    });
  });

  describe('loadScheduleItemTypes$', () => {
    it('should emit a load success with a payload of the items fetched from the server', () => {
      const subject = <ScheduleItemEffects>TestBed.get(ScheduleItemEffects);
      
      const emits = [];
      subject.loadScheduleItemTypes$.subscribe((action)=> {
        emits.push(action);
      });

      //Act
      actions$.next(ScheduleItemActions.loadScheduleItemTypes());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemTypesLoadSuccess([]));
    });
  });

});