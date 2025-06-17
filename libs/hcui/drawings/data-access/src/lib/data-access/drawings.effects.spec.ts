import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { BehaviorSubject, Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DrawingsEffects } from './drawings.effects';
import { handleScaleChangeRequested } from './drawings.actions';

import { SplitWindowDrawingApi, SplitWindowDrawingCommands } from '@hcworkspace/hcui/takeoff/split-window/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';

describe('DrawingsEffects', () => {
  let actions$: Observable<Action>;
  let effects: DrawingsEffects;
  let scheduler: TestScheduler;
  let takeoffOrchestratorApiMock: TakeoffOrchestratorApi;
  let splitWindowDrawingApiMock: SplitWindowDrawingApi;

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    const takeoffOrchestratorApiStub = {
      updateTakeoffByScaleChange: jest.fn(),
    };

    const splitWindowDrawingApiStub = {
      isPrimaryDrawingDetached$: new BehaviorSubject<boolean>(false),
    };

    TestBed.configureTestingModule({
      providers: [
        DrawingsEffects,
        provideMockActions(() => actions$),
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApiStub },
        { provide: SplitWindowDrawingApi, useValue: splitWindowDrawingApiStub },
      ],
    });

    effects = TestBed.inject(DrawingsEffects);
    takeoffOrchestratorApiMock = TestBed.inject(TakeoffOrchestratorApi);
    splitWindowDrawingApiMock = TestBed.inject(SplitWindowDrawingApi);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('handleScaleChangeRequested$', () => {
    const mockScale: Scale = { id: 'scale-1', name: '1/4"=1\'', drawingLength: 100, screenLength: 25, scaleType: ScaleType.Imperial };
    const mockDrawingId = 'drawing-123';
    const mockEstimateId = 'estimate-456';
    const mockScaleMultiplier = 2;
    const inputAction = handleScaleChangeRequested({ newScale: mockScale, drawingId: mockDrawingId, estimateId: mockEstimateId, scaleMultiplier: mockScaleMultiplier });

    it('should call orchestrator API when drawing is NOT detached', () => {
      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('-a', { a: inputAction });
        expectObservable(effects.handleScaleChangeRequested$).toBe('-');
      });

      expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledWith(
        mockEstimateId,
        mockScale,
        mockDrawingId,
        mockScaleMultiplier
      );
    });

    it('should dispatch command when drawing IS detached', () => {
      (splitWindowDrawingApiMock.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('-a', { a: inputAction });

        const expectedAction = SplitWindowDrawingCommands.updateTakeoffByScaleChange({
          estimateId: mockEstimateId,
          scale: mockScale,
          drawingId: mockDrawingId,
          scaleMultiplier: mockScaleMultiplier,
        });

        expectObservable(effects.handleScaleChangeRequested$).toBe('-b', { b: expectedAction });
      });

      expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).not.toHaveBeenCalled();
    });
  });

  describe('scaleChangeSuccess$', () => {
    it('should map updateTakeoffByScaleChangeSuccess to scaleChangeSuccess command', () => {
      const mockScale: Scale = { id: 'scale-1', name: '1/4"=1\'', drawingLength: 100, screenLength: 25, scaleType: ScaleType.Imperial };
      const mockDrawingId = 'drawing-123';
      const inputAction = TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
        drawingId: mockDrawingId,
        newScale: mockScale,
      });

      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('-a', { a: inputAction });
        const expectedAction = DrawingCommands.scaleChangeSuccess({
          drawingId: mockDrawingId,
          newScale: mockScale,
        });
        expectObservable(effects.scaleChangeSuccess$).toBe('-b', { b: expectedAction });
      });
    });
  });
});
