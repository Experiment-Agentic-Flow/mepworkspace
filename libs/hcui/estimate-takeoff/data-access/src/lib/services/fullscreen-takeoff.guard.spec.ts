import { cold } from 'jasmine-marbles';
import { TestBed, async, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { FullscreenTakeoffGuard } from './fullscreen-takeoff.guard';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('The FullscreenTakeoffGuard', () => {
  const router: Router = <any>{
    navigate() {}
  };

  let gguard: FullscreenTakeoffGuard;

  const licenseFacade = <any> {
    get featureNewTakeoff$() {return;},
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FullscreenTakeoffGuard,
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useFactory: () => licenseFacade}
      ]
    });
    gguard = TestBed.get(FullscreenTakeoffGuard);
  });

  describe('The Fullscreen Takeoff Guard', () => {
    it('should ...', inject([FullscreenTakeoffGuard], (guard: FullscreenTakeoffGuard) => {
      expect(guard).toBeTruthy();
    }));

    it('should activate', async () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');
      const testFacade = TestBed.get(LicenseFacade);
      spyOnProperty(testFacade, 'featureNewTakeoff$').and.returnValue( cold('a|', { a: true } ) );
      const expected$ = cold('d|', { d: true });
      expect(gguard.canActivate()).toBeObservable(expected$);

      //router called with estimate-takeoff
      gguard.canActivate().subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['estimate-takeoff']);
      });
    });

    it('should not activate', async () => {
      const testFacade = TestBed.get(LicenseFacade);
      spyOnProperty(testFacade, 'featureNewTakeoff$').and.returnValue( cold('a|', { a: false } ) );
      const expected$ = cold('d|', { d: false });
      expect(gguard.canActivate()).toBeObservable(expected$);

      // can activate should output true
      expect(gguard.canActivate()).toBeTruthy();
    });
  });
});
