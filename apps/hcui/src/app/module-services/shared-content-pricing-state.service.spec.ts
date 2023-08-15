import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SharedContentPricingStateService } from './shared-content-pricing-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('SharedContentPricingStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        SharedContentPricingStateService,
        {
          provide: TranslocoService,
          useFactory: () =>
            MockService(TranslocoService, <any>{
              selectTranslateObject() {
                return of({ summary: 'Summary' });
              },
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              title$: of('estimate-name'),
            }),
        },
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
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);
    expect(subject).toBeTruthy();
  });

  it('should build the starting breadcrumb', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);

    const emits = [];
    subject.startingBreadcrumb$.subscribe((breadcrumb) => emits.push(breadcrumb));

    expect(emits[0].length).toEqual(2);
    expect(emits[0][0]).toEqual({ name: 'estimate-name', path: '/summary' });
    expect(emits[0][1]).toEqual({ name: 'Summary', path: '/summary' });
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable from the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(MepAuthenticateFacade);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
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
        subject.isAlternatesVisible$.subscribe((isAlternatesVisible)=> emits.push(isAlternatesVisible));

        expect(emits[0]).toEqual(testcase);
      })
    );
  });
});
