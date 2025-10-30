import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingLinkUnlinkOrchestratorEffects } from './split-window-drawing-link-unlink.orchestrator.effects';

describe('SplitWindowDrawingLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingLinkUnlinkOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitWindowDrawingLinkUnlinkOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowDrawingLinkUnlinkOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('annotationGroupLinked$', () => {
    it('should return linkLineItemAnnotationCompleted', () => {
      actions$ = hot('a', {
        a: AnnotationEvents.annotationGroupLinked(),
      });

      const expected = hot('a', {
        a: SplitWindowActions.linkLineItemAnnotationCompleted(),
      });

      expect(effects.annotationGroupLinked$).toSatisfyOnFlush(() => {
        expect(effects.annotationGroupLinked$).toBeObservable(expected);
      });
    });
  });

  describe('unlinkLineItemAnnotationSuccess$', () => {
    it('should return AnnotationCommands.syncUnlinkedAnnotationGroup', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUnlinkLineItemAnnotationSuccess({
          estimateLineItemId: 'takeoffId',
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncUnlinkedAnnotationGroup([{ takeoffId: 'takeoffId' }]),
      });

      expect(effects.unlinkLineItemAnnotationSuccess$).toSatisfyOnFlush(() => {
        expect(effects.unlinkLineItemAnnotationSuccess$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastLinkLineItemAnnotationSuccess$', () => {
    it('should return AnnotationCommands.syncLinkedAnnotationGroup', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationSuccess({
          estimateLineItemId: 'takeoffId',
          measurementId: 'measurementId',
          itemDescription: 'itemDescription',
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncLinkedAnnotationGroup('takeoffId', 'measurementId', 'itemDescription'),
      });

      expect(effects.broadcastLinkLineItemAnnotationSuccess$).toSatisfyOnFlush(() => {
        expect(effects.broadcastLinkLineItemAnnotationSuccess$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastSyncSavedAnnotationGroups$', () => {
    it('should return AnnotationCommands.syncSavedAnnotationGroups', () => {
      const annotationGroups = [{ id: 'group1' } as AnnotationGroup, { id: 'group2' } as AnnotationGroup];
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastSyncSavedAnnotationGroups({ annotationGroups }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
      });

      expect(effects.broadcastSyncSavedAnnotationGroups$).toSatisfyOnFlush(() => {
        expect(effects.broadcastSyncSavedAnnotationGroups$).toBeObservable(expected);
      });
    });
  });
});
