import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { SharedContentPricingStateService } from './shared-content-pricing-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

describe('SharedContentPricingStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedContentPricingStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              sessionToken$: EMPTY,
            }),
        },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureFlagData$: EMPTY,
              featureDevAlternates$: EMPTY,
            }),
        },
        {
          provide: SxuiProjectsFacade,
          useFactory: () =>
            MockService(SxuiProjectsFacade, {
              bom$: EMPTY,
            }),
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable from the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(MepAuthenticateFacade);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });

  it('should build the starting breadcrumb', () => {
    let emits = [];

    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.bom$ = new BehaviorSubject({ id: '1', name: 'bom-name-1' } as BomModel).asObservable();

    const subject = TestBed.inject(SharedContentPricingStateService);
    subject.startingBreadcrumb$.subscribe((breadcrumb) => (emits = breadcrumb));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual({ id: 'bom', name: 'Bom', path: '/bom/1' });
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_Breadcrumbs: testcase } as FeatureToggleData);
      const subject = TestBed.inject(SharedContentPricingStateService);

      const emits = [];
      subject.featureDevBreadcrumbs$.subscribe((featureDevBreadcrumbs) => emits.push(featureDevBreadcrumbs));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevAlternates', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevAlternates$ = of(testcase);
      const subject = TestBed.inject(SharedContentPricingStateService);

      const emits = [];
      subject.featureDevAlternates$.subscribe((featureDevAlternates) => emits.push(featureDevAlternates));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(testcase);
    });
  });

  describe('isAlternatesVisible$', () => {
    [true, false].forEach((testcase) =>
      it(`should provide value (${testcase}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = of({ SX_DEV_Alternates: testcase } as FeatureToggleData);
        const subject = TestBed.inject(SharedContentPricingStateService);

        const emits = [];
        subject.isAlternatesVisible$.subscribe((isAlternatesVisible) => emits.push(isAlternatesVisible));

        expect(emits[0]).toEqual(testcase);
      })
    );
  });
});
