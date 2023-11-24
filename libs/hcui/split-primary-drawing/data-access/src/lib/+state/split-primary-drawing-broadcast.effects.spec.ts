import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';
import * as BroadcastedSplitPrimaryDrawingActions from './split-primary-drawing-broadcasted.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<any>;
  let broadcastService: BroadcastService;

  beforeEach(() => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);
    broadcastService.onMessage$ = of({ type: 'test' });

    TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingBroadcastEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: BroadcastService, useValue: broadcastService },
      ],
    });
  });

  it('should be created', () => {
    let effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);
    expect(effects).toBeTruthy();
  });

  describe('onMessage$', () => {
    it('should filter and map the actions correctly', () => {
      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      const expectedAction = BroadcastedSplitPrimaryDrawingActions.broadcastedCombinePrimaryDrawing();

      broadcastService.onMessage$ = of(action);
      let effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);

      let result;
      effects.onMessage$.subscribe((res) => (result = res));

      expect(result).toEqual(expectedAction);
    });

    it('should not map the action if filter does not pass', () => {
      broadcastService.onMessage$ = of({ type: 'test' });
      let effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);

      let result;
      effects.onMessage$.subscribe((res) => (result = res));

      expect(result).not.toBeDefined();
    });
  });

  describe('broadcastActions$', () => {
    it('should publish the action', () => {
      let effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);

      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      actions$ = hot('-a-|', { a: action });

      expect(effects.broadcastActions$).toBeObservable(hot('-a-|', { a: action }));
      expect(broadcastService.publish).toHaveBeenCalledWith(action);
    });
  });
});
