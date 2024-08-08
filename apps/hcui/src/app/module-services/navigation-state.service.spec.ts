import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { cold } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { menuType } from '../menu/menu-type';
import { NavigationStateService } from './navigation-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('NavigationStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, { isAuthenticated$: EMPTY, userName$: EMPTY, logout: () => {} }),
        },
        { provide: CustomerFacade, useFactory: () => MockService(CustomerFacade, { customer$: EMPTY }) },
        {
          provide: FeatureFlagsApi,
          useFactory: () =>
            MockService(FeatureFlagsApi, {
              featureMCAALabor$: EMPTY,
              featureLMP$: EMPTY,
              featureFlagData$: EMPTY,
              isEmsV4$: EMPTY
            }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, { applicationSettings$: EMPTY }),
        },
        { provide: McaaFacade, useFactory: () => MockService(McaaFacade, { mcaaAuthDetails$: EMPTY }) },
        {
          provide: MenuConfigFactory,
          useFactory: () =>
            MockService(MenuConfigFactory, {
              getMenuOptions: () => EMPTY,
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              menuType$: EMPTY,
              isMenuTypeLoaded$: EMPTY,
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

  it('should set canSignOut as true', (done) => {
    const subject = TestBed.inject(NavigationStateService);

    subject.canSignOut$.subscribe((canSignOut) => {
      expect(canSignOut).toEqual(true);
      done();
    });
  });

  it('should set companyName to undefined if customer is undefined', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: undefined });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: undefined }));
  });

  [
    { featureLMP: true, region: 'UK', showMyTrimbleAccountMenuLink: false },
    { featureLMP: true, region: 'US', showMyTrimbleAccountMenuLink: true },
    { featureLMP: false, region: 'UK', showMyTrimbleAccountMenuLink: true },
    { featureLMP: false, region: 'US', showMyTrimbleAccountMenuLink: true },
  ].forEach(({ featureLMP, region, showMyTrimbleAccountMenuLink }) => {
    it(`should set showMyTrimbleAccountMenuLink to ${showMyTrimbleAccountMenuLink} when featureLMP is ${featureLMP} and region is ${region}`, () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureLMP$ = cold('a', { a: featureLMP });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = cold('a', {
        a: { region } as any,
      });

      const subject = TestBed.inject(NavigationStateService);

      expect(subject.showMyTrimbleAccountMenuLink$).toBeObservable(cold('a', { a: showMyTrimbleAccountMenuLink }));
    });
  });

  [
    { featureLMP: true, uri: environment.lmpURI, isEmsv4: false },
    { featureLMP: true, uri: environment.myTrimbleURI, isEmsv4: true },
    { featureLMP: false, uri: environment.ampURI, isEmsv4: false },
    { featureLMP: false, uri: environment.myTrimbleURI, isEmsv4: true },
  ].forEach(({ featureLMP, uri, isEmsv4 }) => {
    it(`should set myTrimbleAccountURI to ${uri} when featureLMP is ${featureLMP} and isEmsv4 is ${isEmsv4}`, () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureLMP$ = cold('a', { a: featureLMP });
      featureFlagsApi.isEmsV4$ = of(isEmsv4);

      const subject = TestBed.inject(NavigationStateService);

      expect(subject.myTrimbleAccountURI$).toBeObservable(cold('a', { a: uri }));
    });
  });

  it('should call authentication facade logout on logout', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout');

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    subject.logout();

    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should get the menuOptions when menu type is loaded', () => {
    const menuConfigFactory = TestBed.inject(MenuConfigFactory);
    const getMenuOptionsSpy = spyOn(menuConfigFactory, 'getMenuOptions').and.callFake(() => of({} as any));

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.menuType$ = of(menuType.home);
    navigationFacade.isMenuTypeLoaded$ = of(true);

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const emits = [];
    subject.menuOptions$.subscribe((menuOptions) => emits.push(menuOptions));

    expect(emits[0]).toEqual({});
    expect(getMenuOptionsSpy).toHaveBeenCalled();
  });

  it('should get the header Icon', () => {
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const result = subject.getHeaderIcon();

    expect(result).toEqual('../assets/images/trimble-estimation-mep-logo.svg');
  });
});
