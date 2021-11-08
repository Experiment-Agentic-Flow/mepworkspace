import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { cold } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { HcuiMenuType } from './../../../../../libs/shared/navigation/model/src/lib/models/application-menu-types/hcui-menu-type';
import { NavigationStateService } from './navigation-state.service';

describe('NavigationStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, { isAuthenticated$: EMPTY, userName$: EMPTY, logout() {} }),
        },
        { provide: CustomerFacade, useFactory: () => MockService(CustomerFacade, { selectedCustomer$: EMPTY }) },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureMCAALabor$: EMPTY,
              featureLMP$: EMPTY,
              featureTruEstLcSettings$: EMPTY,
            }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, { companySettings$: EMPTY }),
        },
        { provide: McaaFacade, useFactory: () => MockService(McaaFacade, { mcaaAuthDetails$: EMPTY }) },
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
            }),
        },
      ],
    });
  });

  it('should set companyName to the name of the selected customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = cold('a', { a: { accountName: 'test' } });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: 'test' }));
  });

  it('should set companyName to undefined if customer is undefined', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = cold('a', { a: undefined });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: undefined }));
  });

  [
    { featureMCAALabor: true, industry: DiscriminatorIndustry.Mechanical, showMcaa: true },
    { featureMCAALabor: true, industry: DiscriminatorIndustry.Electrical, showMcaa: false },
    { featureMCAALabor: false, industry: DiscriminatorIndustry.Mechanical, showMcaa: false },
    { featureMCAALabor: false, industry: DiscriminatorIndustry.Electrical, showMcaa: false },
  ].forEach(({ featureMCAALabor, industry, showMcaa }) => {
    it(`should set showMcaa to ${showMcaa} when featureMCAALabor is ${featureMCAALabor} and industry is ${industry}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = cold('a', { a: featureMCAALabor });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = cold('a', {
        a: <any>{ industry: industry },
      });

      const subject = TestBed.inject(NavigationStateService);

      expect(subject.showMcaa$).toBeObservable(cold('a', { a: showMcaa }));
    });
  });

  [
    { featureLMP: true, region: 'UK', showMyTrimbleAccountMenuLink: false },
    { featureLMP: true, region: 'US', showMyTrimbleAccountMenuLink: true },
    { featureLMP: false, region: 'UK', showMyTrimbleAccountMenuLink: true },
    { featureLMP: false, region: 'US', showMyTrimbleAccountMenuLink: true },
  ].forEach(({ featureLMP, region, showMyTrimbleAccountMenuLink }) => {
    it(`should set showMyTrimbleAccountMenuLink to ${showMyTrimbleAccountMenuLink} when featureLMP is ${featureLMP} and region is ${region}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureLMP$ = cold('a', { a: featureLMP });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = cold('a', {
        a: <any>{ region: region },
      });

      const subject = TestBed.inject(NavigationStateService);

      expect(subject.showMyTrimbleAccountMenuLink$).toBeObservable(cold('a', { a: showMyTrimbleAccountMenuLink }));
    });
  });

  [
    { featureLMP: true, uri: environment.lmpURI },
    { featureLMP: false, uri: environment.ampURI },
  ].forEach(({ featureLMP, uri }) => {
    it(`should set myTrimbleAccountURI to ${uri} when featureLMP is ${featureLMP}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureLMP$ = cold('a', { a: featureLMP });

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
    const getMenuOptionsSpy = spyOn(menuConfigFactory, 'getMenuOptions').and.callFake(() => of(<any>{}));

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.menuType$ = of(HcuiMenuType.Home);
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

    expect(result).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });
});
