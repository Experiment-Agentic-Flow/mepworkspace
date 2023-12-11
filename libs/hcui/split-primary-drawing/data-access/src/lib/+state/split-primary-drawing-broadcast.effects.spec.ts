import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable } from 'rxjs';
import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';
import * as BroadcastedSplitPrimaryDrawingActions from './split-primary-drawing-broadcasted.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitPrimaryDrawingBroadcastEffects;
  let broadcastServiceStub: BroadcastService;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService, {
      onMessage$: new BehaviorSubject<Action>(null),
    });
    spyOnAllFunctions(broadcastServiceStub);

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
      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      actions$ = hot('-a-|', { a: action });

      expect(effects.broadcastActions$).toBeObservable(hot('-a-|', { a: action }));
      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(action);
    });
  });
});
