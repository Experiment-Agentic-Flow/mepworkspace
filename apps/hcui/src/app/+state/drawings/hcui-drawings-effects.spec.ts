import { TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
    createTakeoffHubConnection,
    disconnectTakeoffHub,
    scaleChangeRequested,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { HcuiAppDrawingsEffects } from './hcui-drawings-effects';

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

        const mockDrawing: Drawing = {
          id: drawingId,
          name: 'Drawing Name',
          status: StatusType.InProgress,
          createdDate: '2023-05-01T00:00:00',
          estimateId: 'estimate-1',
          scale: {
            id: 'scale-2',
            name: '1/10"=1\'',
            drawingLength: 100,
            screenLength: 25,
            scaleType: ScaleType.Imperial,
          },
          scaleId: 'scale-1',
          rotation: 0,
          pageNumber: 1,
          userId: 'user-1',
        } as Drawing;

        const actionPayload = {
          newScale,
          drawing: mockDrawing,
          scaleMultiplier,
        };
        const inputAction = scaleChangeRequested(actionPayload);

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(HcuiAppDrawingsEffects);

        const subscription = effects.hcuiHandleScaleChangeRequested$.subscribe();
        flush();

        expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledTimes(1);
        expect(takeoffOrchestratorApiMock.updateTakeoffByScaleChange).toHaveBeenCalledWith(
          newScale,
          mockDrawing.id,
          scaleMultiplier
        );
        subscription.unsubscribe();
      });
    });
  });

  describe('createTakeoffHubConnection$', () => {
    it('should call takeoffOrchestratorApi.createTakeoffHubConnection and not dispatch', () => {
      scheduler.run(({ hot, flush }) => {
        const actionPayload = {
          estimateId: 'estimate-123',
          userId: 'user-456',
          transactionId: 'transaction-789',
        };
        const inputAction = createTakeoffHubConnection(actionPayload);

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(HcuiAppDrawingsEffects);

        const subscription = effects.createTakeoffHubConnection$.subscribe();
        flush();

        expect(takeoffOrchestratorApiMock.createTakeoffHubConnection).toHaveBeenCalledTimes(1);
        expect(takeoffOrchestratorApiMock.createTakeoffHubConnection).toHaveBeenCalledWith(
          actionPayload.estimateId,
          actionPayload.userId,
          actionPayload.transactionId
        );
        subscription.unsubscribe();
      });
    });
  });

  describe('disconnectTakeoffHub$', () => {
    it('should call takeoffOrchestratorApi.disconnectTakeoffHub and not dispatch', () => {
      scheduler.run(({ hot, flush }) => {
        const actionPayload = {
          estimateId: 'estimate-123',
          userId: 'user-456',
          transactionId: 'transaction-789',
        };
        const inputAction = disconnectTakeoffHub(actionPayload);

        actions$ = hot('-a', { a: inputAction });
        effects = TestBed.inject(HcuiAppDrawingsEffects);

        const subscription = effects.disconnectTakeoffHub$.subscribe();
        flush();

        expect(takeoffOrchestratorApiMock.disconnectTakeoffHub).toHaveBeenCalledTimes(1);
        expect(takeoffOrchestratorApiMock.disconnectTakeoffHub).toHaveBeenCalledWith(
          actionPayload.estimateId,
          actionPayload.userId,
          actionPayload.transactionId
        );
        subscription.unsubscribe();
      });
    });
  });
});
