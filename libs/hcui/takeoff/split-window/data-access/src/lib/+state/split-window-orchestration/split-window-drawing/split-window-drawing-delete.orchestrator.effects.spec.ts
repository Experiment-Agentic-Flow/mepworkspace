import { TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingDeleteOrchestratorEffects } from './split-window-drawing-delete.orchestrator.effects';

describe('SplitWindowDrawingDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingDeleteOrchestratorEffects;
  let mepToastServiceStub: MepToastService;
  let translocoServiceStub: TranslocoService;

  beforeEach(async () => {
    translocoServiceStub = MockService(TranslocoService);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    await TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingDeleteOrchestratorEffects,
        provideMockActions(() => actions$),
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
      ],
    });

    effects = TestBed.inject(SplitWindowDrawingDeleteOrchestratorEffects);
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should dispatch syncDeletedAnnotationGroups and deleteTakeoffCompleted actions and show success toast', () => {
      const successMessage = 'delete success message';
      const translationKey = 'takeoffSplitWindowDataAccess.deleteTakeoff.successDelete';
      const translateSpy = jest.spyOn(translocoServiceStub, 'translate').mockReturnValue(successMessage);

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess({
          annotationGroupIdList: ['annotationGroupId1'],
        }),
      });

      const expected = hot('(ab)', {
        a: AnnotationCommands.syncDeletedAnnotationGroups(['annotationGroupId1']),
        b: SplitWindowActions.deleteTakeoffCompleted(),
      });

      expect(effects.broadcastDeleteTakeoffSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
        expect(mepToastServiceStub.success).toHaveBeenCalledWith(successMessage);
        expect(translateSpy).toHaveBeenCalledWith(translationKey);
      });
    });
  });

  describe('broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess$', () => {
    it('should call syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess from AnnotationCommands', () => {
      const itemIds = ['itemId1', 'itemId2'];
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(itemIds),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(itemIds),
      });

      expect(effects.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastEditTypicalSuccess$', () => {
    it('should dispatch syncDeletedAnnotationGroups from AnnotationCommands with annotation group IDs', () => {
      const annotationGroupIds = ['group1', 'group2', 'group3'];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastEditTypicalSuccess({
          annotationGroupIdList: annotationGroupIds,
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncDeletedAnnotationGroups(annotationGroupIds),
      });

      expect(effects.broadcastEditTypicalSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastEditTypicalSuccess$).toBeObservable(expected);
      });
    });
  });
});
