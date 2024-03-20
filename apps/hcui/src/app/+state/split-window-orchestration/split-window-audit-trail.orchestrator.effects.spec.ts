import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitWindowAuditTrailOrchestratorEffects } from './split-window-audit-trail.orchestrator.effects';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { hot } from 'jasmine-marbles';

describe('SplitWindowAuditTrailOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowAuditTrailOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        SplitWindowAuditTrailOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowAuditTrailOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('refreshAuditTrailGrid$', () => {
    it('should call EstimateTakeoffActions.refreshAuditTrailGrid on broadcastRefreshAuditTrailGrid action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastRefreshAuditTrailGrid(),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.refreshAuditTrailGrid(),
      });

      expect(effects.refreshAuditTrailGrid$).toBeObservable(expected);
    });
  });
});
