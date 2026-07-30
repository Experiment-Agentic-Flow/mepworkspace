import { TestBed } from '@angular/core/testing';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingTakeoffOrchestratorEffects } from './split-window-drawing-takeoff.orchestrator.effects';

describe('SplitWindowDrawingTakeoffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingTakeoffOrchestratorEffects;
  let notifyService: EstimateItemUpdateNotificationsService;

  beforeEach(() => {
    notifyService = MockService(EstimateItemUpdateNotificationsService);

    TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingTakeoffOrchestratorEffects,
        { provide: EstimateItemUpdateNotificationsService, useValue: notifyService },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowDrawingTakeoffOrchestratorEffects);
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should call CoreTakeoffAction.commitTakeoff on broadcastCommitTakeoffFromSplitDrawing action ', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(),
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
        a: SplitWindowBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.cancelTakeoff(),
      });

      expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastTakeoffCreated$', () => {
    it('should call notifyEstimateItemUpdate and dispatch syncSavedAnnotationGroups on broadcastTakeoffCreated action', () => {
      const annotationGroups = null;
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastTakeoffCreated({
          annotationGroups,
        }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
      });

      expect(effects.broadcastTakeoffCreated$).toBeObservable(expected);
    });

    it('should call notifyEstimateItemUpdate when broadcastTakeoffCreated action fires', () => {
      jest.spyOn(notifyService, 'notifyEstimateItemUpdate');
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastTakeoffCreated({ annotationGroups: null }),
      });

      effects.broadcastTakeoffCreated$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(notifyService.notifyEstimateItemUpdate).toHaveBeenCalled();
      });
    });
  });
});
