import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { SplitWindowDrawingDeleteOrchestratorEffects } from './split-window-drawing-delete.orchestrator.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';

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

      expect(effects.annotationGroupDeleted$).toBeObservable(expected);
    });
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should call syncDeletedAnnotationGroup from AnnotationCommands', () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffSuccess({
          annotationGroupId: 'annotationGroupId1',
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncDeletedAnnotationGroup('annotationGroupId1'),
      });

      expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
    });
  });
});
