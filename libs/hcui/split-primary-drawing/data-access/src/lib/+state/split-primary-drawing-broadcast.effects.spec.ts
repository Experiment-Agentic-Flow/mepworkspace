import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';
import * as BroadcastedSplitPrimaryDrawingActions from './split-primary-drawing-broadcasted.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import { Action } from '@ngrx/store';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<any>;
  let effects: SplitPrimaryDrawingBroadcastEffects;
  const broadcastServiceStub = MockService(BroadcastService, {
    publish() {},
    onMessage$: new BehaviorSubject<Action>(null),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingBroadcastEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: BroadcastService, useValue: broadcastServiceStub },
      ],
    });
    effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('onMessage$', () => {
    it('should filter and map the actions correctly', () => {
      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      const expectedAction = BroadcastedSplitPrimaryDrawingActions.broadcastedCombinePrimaryDrawing();

      (broadcastServiceStub.onMessage$ as BehaviorSubject<Action>).next(action);

      let result;
      effects.onMessage$.subscribe((res) => (result = res));

      expect(result).toEqual(expectedAction);
    });

    it('should not map the action if filter does not pass', () => {
      (broadcastServiceStub.onMessage$ as BehaviorSubject<Action>).next({ type: 'test' });

      let result;
      effects.onMessage$.subscribe((res) => (result = res));

      expect(result).not.toBeDefined();
    });
  });

  describe('broadcastActions$', () => {
    it('should publish the action', () => {
      const broadcastServiceSpy = spyOn(broadcastServiceStub, 'publish');

      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      actions$ = hot('-a-|', { a: action });

      expect(effects.broadcastActions$).toBeObservable(hot('-a-|', { a: action }));
      expect(broadcastServiceSpy).toHaveBeenCalledWith(action);
    });
  });
});
