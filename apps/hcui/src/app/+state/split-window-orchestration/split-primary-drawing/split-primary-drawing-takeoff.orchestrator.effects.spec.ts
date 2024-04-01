import { TestBed } from '@angular/core/testing';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitPrimaryDrawingTakeoffOrchestratorEffects } from './split-primary-drawing-takeoff.orchestrator.effects';

describe('SplitPrimaryDrawingTakeoffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingTakeoffOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingTakeoffOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitPrimaryDrawingTakeoffOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastSetCurrentAnnotationGroup$', () => {
    it('should call AnnotationAction.setCurrentAnnotationGroup on broadcastSetCurrentAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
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
        a: SplitPrimaryDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(),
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
        a: SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.cancelTakeoff(),
      });

      expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastSaveAnnotationGroupBySagaSuccess$', () => {
    it('should call AnnotationsActions.saveAnnotationGroupBySagaSuccess on broadcastSaveAnnotationGroupBySagaSuccess action ', () => {
      const annotationGroup = { id: '1' } as AnnotationGroup;
      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastSaveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      const expected = hot('a', {
        a: AnnotationActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      expect(effects.broadcastSaveAnnotationGroupBySagaSuccess$).toBeObservable(expected);
    });
  });
});
