import { Actions } from '@ngrx/effects';
import { SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects } from './split-window-takeoff-update-by-scale-change.orchestrator.effects';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { cold, hot } from 'jest-marbles';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { EMPTY, of } from 'rxjs';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';

describe('SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects', () => {
  let effects: SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects;
  let actions$: Actions;
  let broadcastServiceMock: { publish: jest.Mock };
  let splitWindowDrawingFacadeMock: { isWindowDrawingDetached$: any };

  beforeEach(() => {
    broadcastServiceMock = {
      publish: jest.fn(),
    };

    splitWindowDrawingFacadeMock = {
      isWindowDrawingDetached$: of(true),
    };

    TestBed.configureTestingModule({
      providers: [
        SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects,
        provideMockActions(() => actions$),
        { provide: BroadcastService, useValue: broadcastServiceMock },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacadeMock },
      ],
    });

    effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateTakeoffByScaleChange$', () => {
    it('should call TakeoffOrchestratorActions.updateTakeoffByScaleChange', () => {
      const scaleInfo = {
        scale: (<any>{ id: 'ScaleId' }) as Scale,
        drawingId: 'drawingId1',
        scaleMultiplier: 2,
      };
      const estimateId = 'estimateId1';

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChange({
          estimateId,
          scale: scaleInfo.scale,
          drawingId: scaleInfo.drawingId,
          scaleMultiplier: scaleInfo.scaleMultiplier,
        }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId,
            newScale: scaleInfo.scale,
            drawingId: scaleInfo.drawingId,
            scaleMultiplierRatio: scaleInfo.scaleMultiplier,
          },
        }),
      });

      expect(effects.broadcastUpdateTakeoffByScaleChange$).toSatisfyOnFlush(() => {
        expect(effects.broadcastUpdateTakeoffByScaleChange$).toBeObservable(expected);
      });
    });
  });

  describe('updateTakeoffByScaleChangeSuccess$', () => {
    it('should broadcast updateTakeoffByScaleChangeSuccess when isWindowDrawingDetached$ is true', () => {
      const drawingId = 'drawing-123';
      const newScale = { id: 'scale-456' } as Scale;

      splitWindowDrawingFacadeMock.isWindowDrawingDetached$ = of(true);

      effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);

      actions$ = hot('-a|', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
          drawingId,
          newScale,
        }),
      });

      const subscription = effects.updateTakeoffByScaleChangeSuccess$.subscribe();

      hot('-a|', { a: 'flush' }).subscribe(() => {
        expect(broadcastServiceMock.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({
            drawingId,
            newScale,
          })
        );
        subscription.unsubscribe();
      });
    });

    it('should not broadcast when isWindowDrawingDetached$ is false', () => {
      const drawingId = 'drawing-123';
      const newScale = { id: 'scale-456' } as Scale;

      splitWindowDrawingFacadeMock.isWindowDrawingDetached$ = of(false);

      effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);

      actions$ = hot('-a|', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
          drawingId,
          newScale,
        }),
      });

      const subscription = effects.updateTakeoffByScaleChangeSuccess$.subscribe();

      hot('-a|', { a: 'flush' }).subscribe(() => {
        expect(broadcastServiceMock.publish).not.toHaveBeenCalled();
        subscription.unsubscribe();
      });
    });
  });

  describe('updateTakeoffByScaleChangeFailed$', () => {
    it('should broadcast updateTakeoffByScaleChangeFailed when isWindowDrawingDetached$ is true', () => {
      const drawingId = 'drawing-123';

      splitWindowDrawingFacadeMock.isWindowDrawingDetached$ = of(true);

      effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);

      actions$ = hot('-a|', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({
          drawingId,
        }),
      });

      const subscription = effects.updateTakeoffByScaleChangeFailed$.subscribe();

      hot('-a|', { a: 'flush' }).subscribe(() => {
        expect(broadcastServiceMock.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChangeFailed({
            drawingId,
          })
        );
        subscription.unsubscribe();
      });
    });

    it('should not broadcast when isWindowDrawingDetached$ is false', () => {
      const drawingId = 'drawing-123';

      splitWindowDrawingFacadeMock.isWindowDrawingDetached$ = of(false);

      effects = TestBed.inject(SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects);

      actions$ = hot('-a|', {
        a: TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({
          drawingId,
        }),
      });

      const subscription = effects.updateTakeoffByScaleChangeFailed$.subscribe();

      hot('-a|', { a: 'flush' }).subscribe(() => {
        expect(broadcastServiceMock.publish).not.toHaveBeenCalled();
        subscription.unsubscribe();
      });
    });
  });

  describe('broadcastRefreshAuditTrailGrid$', () => {
    it('should broadcast refreshAuditTrailGrid and refreshDetailedAuditTrailGrid actions', () => {
      const drawingId = 'drawing-123';

      broadcastServiceMock.publish.mockReset();

      actions$ = hot('-a|', {
        a: TakeoffOrchestratorEvents.updateScaleSuccess({
          drawingId,
        }),
      });

      const subscription = effects.broadcastRefreshAuditTrailGrid$.subscribe();

      hot('-a|', { a: 'flush' }).subscribe(() => {
        expect(broadcastServiceMock.publish).toHaveBeenCalledWith(
          EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()
        );

        expect(broadcastServiceMock.publish).toHaveBeenCalledWith(
          EstimateTakeoffBroadcastActions.broadcastRefreshDetailedAuditTrailGrid({
            drawingId,
          })
        );

        subscription.unsubscribe();
      });
    });
  });
});
