import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { cold } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { menuType } from '../menu/menu-type';
import { NavigationStateService } from './navigation-state.service';

describe('NavigationStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isAuthenticated$: EMPTY,
              userName$: EMPTY,
              hasIdToken$: EMPTY,
              logout() {},
            }),
        },
        { provide: CustomerFacade, useFactory: () => MockService(CustomerFacade, { customer$: EMPTY }) },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              license$: EMPTY,
            }),
        },
        {
          provide: FeatureFlagsApi,
          useFactory: () =>
            MockService(FeatureFlagsApi, {
              featureFlagData$: EMPTY,
              featureLMP$: EMPTY,
              isEmsV4$: of(false),
            }),
        },
        {
          provide: MenuConfigFactory,
          useFactory: () =>
            MockService(MenuConfigFactory, {
              getMenuOptions() {
                return EMPTY;
              },
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              menuType$: EMPTY,
              isMenuTypeLoaded$: EMPTY,
              title$: of('Header-Text'),
            }),
        },
        {
          provide: EstimatesFacade,
          useFactory: () =>
            MockService(EstimatesFacade, {
              selectedSubJob$: EMPTY,
            }),
        },
      ],
    });
  });

  it('should set companyName to the name of the customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: { accountName: 'test' } });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: 'test' }));
  });

  it('should set companyName to undefined if customer is undefined', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: undefined });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: undefined }));
  });

  it('should set companyName to undefined if customer is undefined', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: undefined });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: undefined }));
  });

  it('should set showMyTrimbleAccountMenuLink to true by default when lmpURL is defined in environment file', () => {
    const subject = TestBed.inject(NavigationStateService);
    subject.showMyTrimbleAccountMenuLink$.subscribe((res) => {
      expect(res).toBeTruthy();
    });
  });

  [
    { uri: environment.lmpURI, isEmsv4: false, licenseType: LicenseType.EmsPooled },
    { uri: environment.lmpURI, isEmsv4: true, licenseType: LicenseType.EmsPooled },
    { uri: environment.lmpURI, isEmsv4: false, licenseType: LicenseType.EmsNamed },
    { uri: environment.lmpURI, isEmsv4: false, licenseType: LicenseType.Unknown },
    { uri: environment.myTrimbleURI, isEmsv4: true, licenseType: LicenseType.EmsNamed },
    { uri: environment.myTrimbleURI, isEmsv4: true, licenseType: LicenseType.Unknown },
  ].forEach(({ uri, isEmsv4, licenseType }) => {
    it(`should set myTrimbleAccountURI to ${uri} when licenseType is ${licenseType} and isEmsv4 is ${isEmsv4}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureLMP$ = cold('a', { a: true });
      featureFlagsApi.isEmsV4$ = of(isEmsv4);
      licenseFacade.license$ = of(<any>{ licenseType: licenseType });

      const subject = TestBed.inject(NavigationStateService);
      subject.myTrimbleAccountURI$.subscribe((link) => {
        expect(link).toBe(uri);
      });
    });
  });

  [true, false].forEach((hasIdToken) => {
    it(`should set canSignOut as value of mepAuthenticationFacade.hasIdToken$ = "${hasIdToken}"`, (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(hasIdToken);
      const subject = TestBed.inject(NavigationStateService);

      subject.canSignOut$.subscribe((canSignOut) => {
        expect(canSignOut).toEqual(hasIdToken);
        done();
      });
    });
  });

  it('should call authentication facade logout on logout', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = jest.spyOn(mepAuthenticateFacade, 'logout');

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    subject.logout();

    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should get the menuOptions when menu type is loaded and user is authenticated', () => {
    const menuConfigFactory = TestBed.inject(MenuConfigFactory);
    const getMenuOptionsSpy = jest.spyOn(menuConfigFactory, 'getMenuOptions').mockImplementation(() => of(<any>{}));

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.menuType$ = of(menuType.home);
    navigationFacade.isMenuTypeLoaded$ = of(true);
    const mepAuthenticationFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticationFacade.isAuthenticated$ = of(true);

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const emits = [];
    subject.menuOptions$.subscribe((menuOptions) => emits.push(menuOptions));

    expect(emits[0]).toEqual({});
    expect(getMenuOptionsSpy).toHaveBeenCalled();
  });

  it('should get the header Icon', () => {
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    const result = subject.getHeaderIcon();
    expect(result).toEqual('../assets/images/LiveCountLogo.svg');
  });

  it('should get the headerText when have jobname and sub job name', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedSubJob$ = of({ id: '1', name: 'test' });

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.title$ = of('Header-Text');
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const emits = [];
    subject.headerText$.subscribe((headerText) => emits.push(headerText));
    expect(emits[0]).toEqual('Header-Text - test');
  });

  it('should get the headerText only when there is jobname', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedSubJob$ = of(null);

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.title$ = of('Header-Text');
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const emits = [];
    subject.headerText$.subscribe((headerText) => emits.push(headerText));
    expect(emits[0]).toEqual('Header-Text');
  });
});
