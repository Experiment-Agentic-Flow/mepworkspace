import { TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { HcuiAppDrawingsEffects } from './hcui-drawings-effects';
import { hcuiScaleChangeRequested } from './hcui-drawings-actions';

describe('HcuiAppDrawingsEffects', () => {
  let actions$: Observable<any>;
  let effects: HcuiAppDrawingsEffects;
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
        HcuiAppDrawingsEffects,
        provideMockActions(() => actions$),
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApiMock },
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(HcuiAppDrawingsEffects);
    expect(effects).toBeTruthy();
  });

  describe('hcuiHandleScaleChangeRequested$', () => {
    it('should call takeoffOrchestratorApi.updateTakeoffByScaleChange and not dispatch', () => {
      scheduler.run(({ hot, flush }) => {
        const drawingId = 'drawing-123';
        const scaleMultiplier = 2;

        const newScale: Scale = {
          id: 'scale-1',
          name: '1/4"=1\'',
          drawingLength: 100,
          screenLength: 25,
          scaleType: ScaleType.Imperial,
        };

        const mockDrawingId = 'drawing-123';

        const actionPayload = {
          newScale,
          drawingId: mockDrawingId,
          scaleMultiplier,
        };
        const inputAction = hcuiScaleChangeRequested(actionPayload);

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(HcuiAppDrawingsEffects);

        const subscription = effects.hcuiHandleScaleChangeRequested$.subscribe();
        flush();

        expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledTimes(1);
        expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledWith(
          newScale,
          mockDrawingId,
          scaleMultiplier
        );
        subscription.unsubscribe();
      });
    });
  });
});
