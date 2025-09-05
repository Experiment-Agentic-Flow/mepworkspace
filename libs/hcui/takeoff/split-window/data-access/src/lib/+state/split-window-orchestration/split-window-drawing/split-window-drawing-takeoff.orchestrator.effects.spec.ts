import { TestBed } from '@angular/core/testing';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingTakeoffOrchestratorEffects } from './split-window-drawing-takeoff.orchestrator.effects';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('SplitWindowDrawingTakeoffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingTakeoffOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitWindowDrawingTakeoffOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowDrawingTakeoffOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastSetCurrentAnnotationGroup$', () => {
    it('should call AnnotationCommands.setCurrentAnnotationGroup on broadcastSetCurrentAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastSetCurrentAnnotationGroup({
          currentAnnotation: null,
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.setCurrentAnnotationGroup(null),
      });

      expect(effects.broadcastSetCurrentAnnotationGroup$).toBeObservable(expected);
    });
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should call CoreTakeoffAction.commitTakeoff on broadcastCommitTakeoffFromSplitDrawing action ', () => {
      const annotationGroups = [{ id: 'test_id' }] as AnnotationGroup[];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(annotationGroups),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.commitTakeoff({ annotationGroups }),
      });

      expect(effects.broadcastCommitTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should call CoreTakeoffActions.cancelTakeoff on broadcastCancelTakeoffFromSplitDrawing action ', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.cancelTakeoff(),
      });

      expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastTakeoffCreated$', () => {
    it('should call AnnotationCommands.syncSavedAnnotationGroups on broadcastTakeoffCreated action ', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastTakeoffCreated({
          annotationGroups: null,
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(null),
      });

      expect(effects.broadcastTakeoffCreated$).toBeObservable(expected);
    });
  });
});
