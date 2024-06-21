import { TestBed } from '@angular/core/testing';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitWindowDrawingTakeoffOrchestratorEffects } from './split-window-drawing-takeoff.orchestrator.effects';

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
    it('should call AnnotationAction.setCurrentAnnotationGroup on broadcastSetCurrentAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
          currentAnnotation: null,
        }),
      });

      const expected = hot('a', {
        a: AnnotationActions.setCurrentAnnotationGroup(null),
      });

      expect(effects.broadcastSetCurrentAnnotationGroup$).toBeObservable(expected);
    });
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should call CoreTakeoffAction.commitTakeoff on broadcastCommitTakeoffFromSplitDrawing action ', () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.commitTakeoff(),
      });

      expect(effects.broadcastCommitTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should call CoreTakeoffActions.cancelTakeoff on broadcastCancelTakeoffFromSplitDrawing action ', () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.cancelTakeoff(),
      });

      expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
    });
  });
});
