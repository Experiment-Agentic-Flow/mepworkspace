import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowAuditTrailOrchestratorEffects } from './split-window-audit-trail.orchestrator.effects';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { MockService } from 'ng-mocks';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BehaviorSubject } from 'rxjs';

describe('SplitWindowAuditTrailOrchestratorEffects', () => {
  let actions$;
  let broadcastService: BroadcastService;
  let effects: SplitWindowAuditTrailOrchestratorEffects;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);
    
    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);
    
    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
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
    it('should publish EstimateTakeoffActions.refreshAuditTrailGrid via broadcastService when cloneAndUnlinkAnnotationsSuccess and isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: AnnotationActions.cloneAndUnlinkAnnotationsSuccess(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()
      );
    });

    it('should NOT publish EstimateTakeoffActions.refreshAuditTrailGrid via broadcastService when cloneAndUnlinkAnnotationsSuccess and isPrimaryDrawingDetached is false', () => {
      actions$ = hot('a', {
        a: AnnotationActions.cloneAndUnlinkAnnotationsSuccess(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });
});
