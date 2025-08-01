import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { SplitWindowDrawingDeleteOrchestratorEffects } from './split-window-drawing-delete.orchestrator.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';

describe('SplitWindowDrawingDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingDeleteOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitWindowDrawingDeleteOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowDrawingDeleteOrchestratorEffects);
  });

  describe('annotationGroupDeleted$', () => {
    it('should call deleteTakeoffCompleted from SplitWindowActions', () => {
      actions$ = hot('a', {
        a: AnnotationEvents.annotationGroupDeleted(),
      });

      const expected = hot('a', {
        a: SplitWindowActions.deleteTakeoffCompleted(),
      });

      expect(effects.annotationGroupDeleted$).toSatisfyOnFlush(() => {
        expect(effects.annotationGroupDeleted$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should call syncDeletedAnnotationGroups from AnnotationCommands', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess({
          annotationGroupIdList: ['annotationGroupId1'],
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncDeletedAnnotationGroups(['annotationGroupId1']),
      });

      expect(effects.broadcastDeleteTakeoffSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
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
    it('should call syncDeletedTypicalAnnotationGroups from AnnotationCommands with annotation group IDs', () => {
      const annotationGroupIds = ['group1', 'group2', 'group3'];
      
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastEditTypicalSuccess({
          annotationGroupIdList: annotationGroupIds,
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncDeletedTypicalAnnotationGroups(annotationGroupIds),
      });

      expect(effects.broadcastEditTypicalSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastEditTypicalSuccess$).toBeObservable(expected);
      });
    });
  });
});
