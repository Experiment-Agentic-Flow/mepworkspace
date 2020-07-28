import { TestBed, async, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { FullscreenTakeoffGuard } from './fullscreen-takeoff.guard';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('The FullscreenTakeoffGuard', () => {
  const router: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FullscreenTakeoffGuard,
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useValue: {}}
      ]
    });
  });

  it('should ...', inject([FullscreenTakeoffGuard], (guard: FullscreenTakeoffGuard) => {
    expect(guard).toBeTruthy();
  }));

  describe('The Fullscreen Takeoff Guard', () => {

    it('should return false, when the feature flag is false', async () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureNewTakeoff$ = of(false);

      const subject = TestBed.get(FullscreenTakeoffGuard);

      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      expect(routerSpy).not.toHaveBeenCalled();

      const emissions = [];
      subject.canActivate().subscribe(v => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });

    it('should navigate to estimate-takeoff, when the feature flag is true', async () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureNewTakeoff$ = of(true);

      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.get(FullscreenTakeoffGuard);

      subject.canActivate().subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['estimate-takeoff']);
      });
    });

});
});
