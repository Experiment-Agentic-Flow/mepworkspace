import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { SharedTakeoffPublishEffects } from './shared-takeoff-publish.effects';
import * as TakeoffActions from './shared-takeoff.actions';

describe('SharedTakeoffPublishEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const storeStub = { };

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedTakeoffPublishEffects,
        provideMockActions(() => actions$),
        { provide: Store, useFactory: () => storeStub },
    ],
    });
  });

  it('should create', () => {
    const effect = TestBed.inject(SharedTakeoffPublishEffects);
    expect(effect).toBeTruthy();
  });

  describe('takeoffCountChanged$', () => {
    it('should dispatch broadcastEvents.takeoffCountChanged() action', () => {
      actions$.next(TakeoffActions.takeoffCountUpdated({ count: 1 }));
      const effect = TestBed.inject(SharedTakeoffPublishEffects);

      const emits = [];
      effect.takeoffCountChanged$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(TakeoffActions.broadcastEvents.takeoffCountChanged({ updatedValue: 1 }));
    });
  });

  describe('takeoffLengthChanged$', () => {
    it('should dispatch broadcastEvents.takeoffLengthChanged() action', () => {
      actions$.next(TakeoffActions.takeoffLengthUpdated({ length: 1 }));
      const effect = TestBed.inject(SharedTakeoffPublishEffects);

      const emits = [];
      effect.takeoffLengthChanged$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(TakeoffActions.broadcastEvents.takeoffLengthChanged({ updatedValue: 1 }));
    });
  });
});
