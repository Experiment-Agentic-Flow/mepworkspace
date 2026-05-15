import { TestBed } from '@angular/core/testing';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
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
  let mepToastService: MepToastService;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    notifyService = MockService(EstimateItemUpdateNotificationsService);
    spyOnAllFunctions(notifyService);
    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);
    translocoService = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        ConsumeSplitWindowTakeoffEffects,
        provideMockActions(() => actions$),
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: notifyService,
        },
        {
          provide: MepToastService,
          useValue: mepToastService,
        },
        {
          provide: TranslocoService,
          useValue: translocoService,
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

  describe('broadcastUpdateTakeoffInProgress (no consumer effect)', () => {
    it('should not call any service or emit any action when broadcastUpdateTakeoffInProgress is dispatched', () => {
      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffInProgress(),
      });

      expect(actions$).toSatisfyOnFlush(() => {
        expect(notifyService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
        expect(mepToastService.success).not.toHaveBeenCalled();
        expect(mepToastService.error).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateTakeoffSuccess$', () => {
    it('should notify estimate update, show success toast and dispatch syncSaveAnnotationGroupsSuccess', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: { id: 'annotation-group-id' } as any,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject,
      ];
      const message = 'Takeoff successfully updated';
      const emittedActions: Action[] = [];
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockReturnValue(message as ReturnType<TranslocoService['translate']>);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(annotationGroupSaveObjects),
      });

      effects.updateTakeoffSuccess$.subscribe((action) => emittedActions.push(action));

      expect(actions$).toSatisfyOnFlush(() => {
        expect(notifyService.notifyEstimateItemUpdate).toHaveBeenCalledTimes(1);
        expect(translateSpy).toHaveBeenCalledWith(
          'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
        );
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(emittedActions).toEqual([
          AnnotationCommands.syncSaveAnnotationGroupsSuccess(annotationGroupSaveObjects),
        ]);
      });
    });
  });

  describe('updateTakeoffFailed$', () => {
    it('should show error toast and dispatch reloadAnnotationGroups when update takeoff fails', () => {
      const message = 'Failed to update the Audit Trail';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockReturnValue(message as ReturnType<TranslocoService['translate']>);
      const emittedActions: Action[] = [];

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffFailed({
          updateTakeoffErrorInformation: { errorMessage: 'server error' },
        }),
      });

      effects.updateTakeoffFailed$.subscribe((action) => emittedActions.push(action));

      expect(actions$).toSatisfyOnFlush(() => {
        expect(translateSpy).toHaveBeenCalledWith(
          'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure'
        );
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(emittedActions).toEqual([AnnotationCommands.reloadAnnotationGroups()]);
      });
    });
  });
});
