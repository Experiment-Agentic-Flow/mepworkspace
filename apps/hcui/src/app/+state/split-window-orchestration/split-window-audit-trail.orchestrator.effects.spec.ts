import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowAuditTrailOrchestratorEffects } from './split-window-audit-trail.orchestrator.effects';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { MockService } from 'ng-mocks';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

describe('SplitWindowAuditTrailOrchestratorEffects', () => {
  let actions$;
  let broadcastService: BroadcastService;
  let effects: SplitWindowAuditTrailOrchestratorEffects;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);
    
    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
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
    it('should publish EstimateTakeoffActions.refreshAuditTrailGrid via broadcastService when cloneAndUnlinkAnnotationsSuccess', () => {
      actions$ = hot('a', {
        a: AnnotationActions.cloneAndUnlinkAnnotationsSuccess(),
      });

      effects.broadcastRefreshAudiTrailGrid$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        EstimateTakeoffActions.refreshAuditTrailGrid()
      );
    });
  });
});
