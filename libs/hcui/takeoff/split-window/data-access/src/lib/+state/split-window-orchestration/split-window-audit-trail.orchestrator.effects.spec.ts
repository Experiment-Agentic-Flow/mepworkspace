import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowAuditTrailOrchestratorEffects } from './split-window-audit-trail.orchestrator.effects';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { MockService } from 'ng-mocks';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { BehaviorSubject } from 'rxjs';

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
    it('should publish EstimateTakeoffActions.refreshAuditTrailGrid via broadcastService when cloneAndUnlinkAnnotationsSuccess and isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: AnnotationActions.cloneAndUnlinkAnnotationsSuccess(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()
      );
    });

    it('should NOT publish EstimateTakeoffActions.refreshAuditTrailGrid via broadcastService when cloneAndUnlinkAnnotationsSuccess and isWindowDrawingDetached is false', () => {
      actions$ = hot('a', {
        a: AnnotationActions.cloneAndUnlinkAnnotationsSuccess(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });
});
