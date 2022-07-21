import { provideMockActions } from '@ngrx/effects/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LicenseActions } from '@hcworkspace/shared/mep-license-v3/data-access';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(OrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('navigateToProjectLandingPage$', () => {
    it('should redirect to libraries when the loadInitialFeatureFlagsSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = LicenseActions.loadInitialFeatureFlagsSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith(['libraries'], { state: { waitForResolver: false } });
    });
  });
});
