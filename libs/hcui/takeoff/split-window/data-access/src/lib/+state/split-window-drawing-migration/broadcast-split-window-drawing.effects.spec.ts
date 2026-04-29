import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable } from 'rxjs';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { BroadcastSplitWindowDrawingEffects } from './broadcast-split-window-drawing.effects';

describe('BroadcastSplitWindowDrawingEffects', () => {
  let actions$: Observable<Action>;
  let effects: BroadcastSplitWindowDrawingEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let isWindowDrawingDetached$: BehaviorSubject<boolean>;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade, {
      isWindowDrawingDetached$,
    });

    await TestBed.configureTestingModule({
      providers: [
        BroadcastSplitWindowDrawingEffects,
        provideMockActions(() => actions$),
        {
          provide: BroadcastService,
          useValue: broadcastService,
        },
        {
          provide: SplitWindowDrawingFacade,
          useValue: splitWindowDrawingFacade,
        },
      ],
    });

    effects = TestBed.inject(BroadcastSplitWindowDrawingEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('scaleChangeInProgress$', () => {
    it('should publish broadcastScaleChangeInProgress when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      const newScale = { id: 'new-scale-id' } as Scale;
      const drawing = { id: 'drawing-id' } as Drawing;
      const scaleMultiplierRatio = 1.5;

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.scaleChangeInProgress({ newScale, drawing, scaleMultiplierRatio }),
      });

      effects.scaleChangeInProgress$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress({ newScale, drawing, scaleMultiplierRatio })
        );
      });
    });

    it('should not publish broadcastScaleChangeInProgress when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      const newScale = { id: 'new-scale-id' } as Scale;
      const drawing = { id: 'drawing-id' } as Drawing;
      const scaleMultiplierRatio = 1.5;

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.scaleChangeInProgress({ newScale, drawing, scaleMultiplierRatio }),
      });

      effects.scaleChangeInProgress$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('scaleChangeSuccess$', () => {
    it('should publish broadcastScaleChangeSuccess when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      const drawingId = 'drawing-id';
      const newScale = { id: 'new-scale-id' } as Scale;

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({ drawingId, newScale }),
      });

      effects.scaleChangeSuccess$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess({ drawingId, newScale })
        );
      });
    });

    it('should not publish broadcastScaleChangeSuccess when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      const drawingId = 'drawing-id';
      const newScale = { id: 'new-scale-id' } as Scale;

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({ drawingId, newScale }),
      });

      effects.scaleChangeSuccess$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('scaleChangeFailed$', () => {
    it('should publish broadcastScaleChangeFailed when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      const drawingId = 'drawing-id';

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({ drawingId }),
      });

      effects.scaleChangeFailed$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed({ drawingId })
        );
      });
    });

    it('should not publish broadcastScaleChangeFailed when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      const drawingId = 'drawing-id';

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({ drawingId }),
      });

      effects.scaleChangeFailed$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
