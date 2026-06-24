import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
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

  describe('updateTakeoffInProgress$', () => {
    it('should publish broadcastUpdateTakeoffInProgress when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffInProgress(),
      });

      effects.updateTakeoffInProgress$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffInProgress()
        );
      });
    });

    it('should not publish broadcastUpdateTakeoffInProgress when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffInProgress(),
      });

      effects.updateTakeoffInProgress$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateTakeoffSuccess$', () => {
    it('should publish broadcastUpdateTakeoffSuccess when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      const annotationGroupSaveObjects = [
        {
          annotationGroup: { id: 'annotation-group-id' } as any,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject,
      ];

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffSuccess({
          annotationGroupSaveObjects,
          estimateLineItemIds: ['estimate-line-item-id'],
        }),
      });

      effects.updateTakeoffSuccess$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(annotationGroupSaveObjects)
        );
      });
    });

    it('should not publish broadcastUpdateTakeoffSuccess when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      const annotationGroupSaveObjects = [
        {
          annotationGroup: { id: 'annotation-group-id' } as any,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject,
      ];

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffSuccess({
          annotationGroupSaveObjects,
          estimateLineItemIds: ['estimate-line-item-id'],
        }),
      });

      effects.updateTakeoffSuccess$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateTakeoffFailed$', () => {
    it('should publish broadcastUpdateTakeoffFailed when window drawing is detached', () => {
      isWindowDrawingDetached$.next(true);

      const updateTakeoffErrorInformation = { errorMessage: 'server error' };

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffFailed({ updateTakeoffErrorInformation }),
      });

      effects.updateTakeoffFailed$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffFailed({ updateTakeoffErrorInformation })
        );
      });
    });

    it('should not publish broadcastUpdateTakeoffFailed when window drawing is not detached', () => {
      isWindowDrawingDetached$.next(false);

      const updateTakeoffErrorInformation = { errorMessage: 'server error' };

      actions$ = hot('-a', {
        a: TakeoffOrchestratorEvents.updateTakeoffFailed({ updateTakeoffErrorInformation }),
      });

      effects.updateTakeoffFailed$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
