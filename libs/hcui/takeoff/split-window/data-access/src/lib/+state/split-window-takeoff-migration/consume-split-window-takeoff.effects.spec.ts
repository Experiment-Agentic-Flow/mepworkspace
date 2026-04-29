import { TestBed } from '@angular/core/testing';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';
import { ConsumeSplitWindowTakeoffEffects } from './consume-split-window-takeoff.effects';

describe('ConsumeSplitWindowTakeoffEffects', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeSplitWindowTakeoffEffects;
  let notifyService: EstimateItemUpdateNotificationsService;

  beforeEach(async () => {
    notifyService = MockService(EstimateItemUpdateNotificationsService);
    spyOnAllFunctions(notifyService);

    await TestBed.configureTestingModule({
      providers: [
        ConsumeSplitWindowTakeoffEffects,
        provideMockActions(() => actions$),
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: notifyService,
        },
      ],
    });

    effects = TestBed.inject(ConsumeSplitWindowTakeoffEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('scaleChangeInProgress$', () => {
    it('should map broadcastScaleChangeInProgress to DrawingCommands.scaleChangeInProgress', () => {
      const newScale = { id: 'new-scale-id' } as Scale;
      const drawing = { id: 'drawing-id' } as Drawing;
      const scaleMultiplierRatio = 1.5;

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress({
          newScale,
          drawing,
          scaleMultiplierRatio,
        }),
      });

      const expected = hot('-a', {
        a: DrawingCommands.scaleChangeInProgress({
          newScale,
          drawing,
          scaleMultiplier: scaleMultiplierRatio,
        }),
      });

      expect(effects.scaleChangeInProgress$).toBeObservable(expected);
    });
  });

  describe('scaleChangeSuccess$', () => {
    it('should notify estimate update and dispatch reloadAnnotationGroups and syncScaleChange', () => {
      const drawingId = 'drawing-id';
      const newScale = { id: 'new-scale-id' } as Scale;
      const emittedActions: Action[] = [];

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess({ drawingId, newScale }),
      });

      effects.scaleChangeSuccess$.subscribe((action) => emittedActions.push(action));

      expect(actions$).toSatisfyOnFlush(() => {
        expect(notifyService.notifyEstimateItemUpdate).toHaveBeenCalledTimes(1);
        expect(emittedActions).toEqual([
          AnnotationCommands.reloadAnnotationGroups(),
          DrawingCommands.syncScaleChange({ drawingId, newScale }),
        ]);
      });
    });
  });

  describe('scaleChangeFailed$', () => {
    it('should map broadcastScaleChangeFailed to DrawingCommands.revertScaleChange', () => {
      const drawingId = 'drawing-id';

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed({ drawingId }),
      });

      const expected = hot('-a', {
        a: DrawingCommands.revertScaleChange({ drawingId }),
      });

      expect(effects.scaleChangeFailed$).toBeObservable(expected);
    });
  });
});
