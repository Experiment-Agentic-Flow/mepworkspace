import { TestBed } from '@angular/core/testing';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { SplitWindowAuditTrailOrchestratorEffects } from './split-window-audit-trail.orchestrator.effects';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';

describe('SplitWindowAuditTrailOrchestratorEffects', () => {
  let actions$;
  let broadcastService: BroadcastService;
  let effects: SplitWindowAuditTrailOrchestratorEffects;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        SplitWindowAuditTrailOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowAuditTrailOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastRefreshAudiTrailGrid$', () => {
    it('should publish EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid via broadcastService on annotationClonedAndUnlinked action and when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: AnnotationEvents.annotationClonedAndUnlinked(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()
        );
      });
    });

    it('should NOT publish EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid via broadcastService on annotationClonedAndUnlinked action and when isWindowDrawingDetached is false', () => {
      actions$ = hot('a', {
        a: AnnotationEvents.annotationClonedAndUnlinked(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });

    it('should publish EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid via broadcastService on updateScaleCompleted action and when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorAction.updateScaleCompleted(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()
        );
      });
    });

    it('should NOT publish EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid via broadcastService on updateScaleCompleted action and when isWindowDrawingDetached is false', () => {
      actions$ = hot('a', {
        a: TakeoffOrchestratorAction.updateScaleCompleted(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
  });
});
