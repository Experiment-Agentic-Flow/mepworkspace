import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { BroadcastEffects } from './broadcast.effects';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { broadcastEvents } from './broadcast.actions';

describe('BroadcastEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        BroadcastEffects,
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BroadcastEffects);
    expect(subject).toBeTruthy();
  });
  describe('takeoffCountChanged$', () => {
    it('should dispatch a takeoffCountChanged action with the updated count from a takeoffCountUpdated action', () => {
      actions$.next(takeoffCountUpdated({ count: 35 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffCountChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffCountChanged({ updatedValue: 35 })]);
    });
  });

  describe('takeoffLengthChanged$', () => {
    it('should dispatch a takeoffLengthChanged action with the updated length from a takeoffLengthUpdated action', () => {
      actions$.next(takeoffLengthUpdated({ length: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLengthChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLengthChanged({ updatedValue: 35.23 })]);
    });
  });

});
