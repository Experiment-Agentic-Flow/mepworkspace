import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitPrimaryDrawingBroadcastEffects;
  let broadcastServiceStub: BroadcastService;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService);
    spyOnAllFunctions(broadcastServiceStub);

    TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingBroadcastEffects,
        provideMockActions(() => actions$),
        {
          provide: BroadcastService,
          useValue: broadcastServiceStub,
        },
      ],
    });

    effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastActions$', () => {
    it('should dispatch broadcastCombinePrimaryDrawing action when combinePrimaryDrawing action is dispatched', () => {
      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      actions$ = hot('-a', { a: action });

      expect(effects.broadcastActions$).toBeObservable(hot('-a', { a: action }));
      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing()
      );
    });
  });
});
