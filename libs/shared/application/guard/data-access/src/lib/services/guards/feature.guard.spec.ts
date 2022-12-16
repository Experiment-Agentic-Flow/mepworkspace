import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { FeatureGuard } from './feature.guard';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

describe('FeatureGuard', () => {
  let guard: FeatureGuard;
  let router: Router;
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade);
    licenseFacade.license$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: LicenseFacade, useValue: licenseFacade }],
    });
    guard = TestBed.inject(FeatureGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate the route if license contains the feature', (done) => {
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          featureGuard: { name: 'feature' },
        },
      };
      const trimbleLicense = {
        features: ['feature'],
      } as TrimbleLicense;

      licenseFacade.license$ = of(trimbleLicense);

      guard.canActivate(next).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });

    [
      { useDefaultRedirect: true, redirectTo: '', expected: 'projects' },
      { useDefaultRedirect: true, redirectTo: 'url', expected: 'projects' },
      { useDefaultRedirect: false, redirectTo: '', expected: 'projects' },
      { useDefaultRedirect: false, redirectTo: 'url', expected: 'url' },
    ].forEach((testCase) => {
      it(`should navigate the ${
        testCase.expected
      } route if license does NOT contains the feature and use default redirect is ${
        testCase.useDefaultRedirect
      } and redirect to is ${JSON.stringify(testCase.redirectTo)}`, (done) => {
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            featureGuard: {
              name: 'feature',
              useDefaultRedirect: testCase.useDefaultRedirect,
              redirectTo: testCase.redirectTo,
            },
          },
        };
        const trimbleLicense = {
          features: ['feature_CORE'],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        guard.canActivate(next).subscribe((result) => {
          let expected = router.parseUrl(`${testCase.expected}`);
          console.log(expected);
          expect(result as UrlTree).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canActivateChild', () => {
    it('should activate the route if license contains the feature', (done) => {
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          featureGuard: { name: 'feature' },
        },
      };
      const trimbleLicense = {
        features: ['feature'],
      } as TrimbleLicense;

      licenseFacade.license$ = of(trimbleLicense);

      guard.canActivateChild(next).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });

    [
      { useDefaultRedirect: true, redirectTo: '', expected: 'projects' },
      { useDefaultRedirect: true, redirectTo: 'url', expected: 'projects' },
      { useDefaultRedirect: false, redirectTo: '', expected: 'projects' },
      { useDefaultRedirect: false, redirectTo: 'url', expected: 'url' },
    ].forEach((testCase) => {
      it(`should navigate the ${
        testCase.expected
      } route if license does NOT contains the feature and use default redirect is ${
        testCase.useDefaultRedirect
      } and redirect to is ${JSON.stringify(testCase.redirectTo)}`, (done) => {
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            featureGuard: {
              name: 'feature',
              useDefaultRedirect: testCase.useDefaultRedirect,
              redirectTo: testCase.redirectTo,
            },
          },
        };
        const trimbleLicense = {
          features: ['feature_CORE'],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        guard.canActivateChild(next).subscribe((result) => {
          let expected = router.parseUrl(`${testCase.expected}`);
          console.log(expected);
          expect(result as UrlTree).toEqual(expected);
          done();
        });
      });
    });
  });

});
