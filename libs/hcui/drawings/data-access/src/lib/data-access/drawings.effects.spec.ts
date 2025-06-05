import { TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { DrawingsEffects } from './drawings.effects';
import { handleScaleChangeRequested } from './drawings.actions';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';

describe('HcuiAppDrawingsEffects', () => {
  let actions$: Observable<any>;
  let effects: DrawingsEffects;
  let takeoffOrchestratorApiMock: {
    updateTakeoffByScaleChange: jest.Mock;
    createTakeoffHubConnection: jest.Mock;
    disconnectTakeoffHub: jest.Mock;
  };
  let scheduler: TestScheduler;

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    takeoffOrchestratorApiMock = {
      updateTakeoffByScaleChange: jest.fn(),
      createTakeoffHubConnection: jest.fn(),
      disconnectTakeoffHub: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        DrawingsEffects,
        provideMockActions(() => actions$),
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApiMock },
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(DrawingsEffects);
    expect(effects).toBeTruthy();
  });

  describe('handleScaleChangeRequested $', () => {
    it('should call takeoffOrchestratorApi.updateTakeoffByScaleChange and not dispatch', () => {
      scheduler.run(({ hot, flush }) => {
        const scaleMultiplier = 2;

        const newScale: Scale = {
          id: 'scale-1',
          name: '1/4"=1\'',
          drawingLength: 100,
          screenLength: 25,
          scaleType: ScaleType.Imperial,
        };

        const mockDrawingId = 'drawing-123';
        const mockEstimateId = 'estimate-456';
        const actionPayload = {
          newScale,
          drawingId: mockDrawingId,
          estimateId: mockEstimateId,
          scaleMultiplier,
        };
        const inputAction = handleScaleChangeRequested(actionPayload);

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(DrawingsEffects);

        const subscription = effects.handleScaleChangeRequested$.subscribe();
        flush();

        expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledExactlyOnceWith(
          mockEstimateId,
          newScale,
          mockDrawingId,
          scaleMultiplier
        );
        subscription.unsubscribe();
      });
    });
  });

  describe('scaleChangeSuccess$', () => {
    it('should map updateTakeoffByScaleChangeSuccess to scaleChangeSuccess action', () => {
      scheduler.run(({ hot, expectObservable }) => {
        const mockDrawingId = 'drawing-123';
        const mockScale: Scale = {
          id: 'scale-1',
          name: '1/4"=1\'',
          drawingLength: 100,
          screenLength: 25,
          scaleType: ScaleType.Imperial,
        };

        const inputAction = TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({
          drawingId: mockDrawingId,
          newScale: mockScale,
        });

        const expectedOutput = DrawingCommands.scaleChangeSuccess({
          drawingId: mockDrawingId,
          newScale: mockScale,
        });

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(DrawingsEffects);

        expectObservable(effects.scaleChangeSuccess$).toBe('-a', {
          a: expectedOutput,
        });
      });
    });
  });
});
