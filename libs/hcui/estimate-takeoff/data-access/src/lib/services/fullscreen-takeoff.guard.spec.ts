import { cold } from 'jasmine-marbles';
import { TestBed, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { FullscreenTakeoffGuard } from './fullscreen-takeoff.guard';

describe('The FullscreenTakeoffGuard', () => {
  let guard: FullscreenTakeoffGuard;

  const licenseFacade = <any>{
    get featureNewTakeoff$() {
      return;
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FullscreenTakeoffGuard, { provide: LicenseFacade, useFactory: () => licenseFacade }]
    });
    guard = TestBed.get(FullscreenTakeoffGuard);
  });

  describe('The Fullscreen Takeoff Guard', () => {
    it('should create', inject([FullscreenTakeoffGuard], (guard: FullscreenTakeoffGuard) => {
      expect(guard).toBeTruthy();
    }));

    it('should activate if the feature flag is set to true', async () => {
      const stateService = TestBed.get(LicenseFacade);
      spyOnProperty(stateService, 'featureNewTakeoff$').and.returnValue(cold('a|', { a: true }));

      const expected$ = cold('d|', { d: true });
      expect(guard.canActivate()).toBeObservable(expected$);
    });

    it('should not activate if the feature flag is set to false', async () => {
      const stateService = TestBed.get(LicenseFacade);
      spyOnProperty(stateService, 'featureNewTakeoff$').and.returnValue(cold('a|', { a: false }));

      const expected$ = cold('d|', { d: false });
      expect(guard.canActivate()).toBeObservable(expected$);
    });

    it('should activate child if the feature flag is set to true', async () => {
      const stateService = TestBed.get(LicenseFacade);
      spyOnProperty(stateService, 'featureNewTakeoff$').and.returnValue(cold('a|', { a: true }));

      const expected$ = cold('d|', { d: true });
      expect(guard.canActivateChild()).toBeObservable(expected$);
    });

    it('should not activate child if the feature flag is set to false', async () => {
      const stateService = TestBed.get(LicenseFacade);
      spyOnProperty(stateService, 'featureNewTakeoff$').and.returnValue(cold('a|', { a: false }));

      const expected$ = cold('d|', { d: false });
      expect(guard.canActivateChild()).toBeObservable(expected$);
    });
  });
});
