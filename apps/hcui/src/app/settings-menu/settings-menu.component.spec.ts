import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SettingsMenuComponent } from './settings-menu.component';
import { of, BehaviorSubject, Observable } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { Routes, Router } from '@angular/router';
import * as dialog from 'devextreme/ui/dialog';
import { Component } from '@angular/core';
import { LogsComponent } from '@hcworkspace/logger';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockComponent } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { using } from 'jasmine-test-cases';
import { MepAuthenticateFacade, mepAuthenticateQuery, MepAuthenticateState, SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles';

@Component({ template: '' })
class FakeComponent { }

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'mep-mcaa-authentication',
  template: ''
})
class MCAAAuthenticationStubComponent {
}

describe('SettingsMenuComponent', () => {
  let component: SettingsMenuComponent;
  let mockAptrinsic: AptrinsicService;
  let fixture: ComponentFixture<SettingsMenuComponent>;
  let storeState: {
    mepauthenticate: MepAuthenticateState
  };

  beforeEach(() => {
    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent },
      { path: 'mcaaauthentication', component: FakeComponent },
      { path: 'mycontent', component: FakeComponent },
      { path: 'contacts', component: FakeComponent },
      { path: 'sites', component: FakeComponent }
    ];

    const appSettingsFacadeStub = <any>{
      companySettings$: of()
    };

    const licenseFacadeStub = <any>{
      featureMCAALabor$: of(true),
      featureFlagData$: of({
        TruEst_MCAA_Labor: true
      }),
      isNewApplicationNavigationEnabled$: of(true)
    };

    const mepAuthenticateFacadeStub = {
      isAuthenticated$: of(true),
      get userName$() { return of(null); },
      logout() { }
    };

    const mcaaFacadeStub = {
      mcaaAuthDetails$: of({})
    }

    const customerFacadeStub = {
      get selectedCustomer$() { return of(null); }
    };

    mockAptrinsic = <any>{
      aptrinsicBot(event, params) { }
    };

    storeState = {
      mepauthenticate: <any>{
        accessToken: '',
        authenticated: false,
        token: undefined,
        mcaaAuthDetails: undefined
      }
    }

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule,
        HttpClientTestingModule,
        FeatureToggleModule,
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule
      ],
      declarations: [SettingsMenuComponent, FakeComponent, MockComponent(LogsComponent), MCAAAuthenticationStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: McaaFacade, useFactory: () => mcaaFacadeStub },
        { provide: AptrinsicService, useFactory: () => mockAptrinsic },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('logout() should call mepAuthenticateFacade logout', fakeAsync(() => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({ show() { return Promise.resolve(true); } });
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacadeStub, 'logout');

    component.logout();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(logoutSpy).toHaveBeenCalled();
  }));

  it('logout() should not call log out when confirmLogout is undefined', fakeAsync(() => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({ show() { return Promise.resolve(undefined); } });
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacadeStub, 'logout');

    component.logout();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(logoutSpy).not.toHaveBeenCalled();
  }));

  it('should invert popupvisible', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.closePopover();

    fixture.detectChanges();
    expect(component.userSettingsPopupVisible).toBeFalsy();

    component.openPopover();
    fixture.detectChanges();

    fixture.detectChanges();
    expect(component.userSettingsPopupVisible).toBeTruthy();
  });

  it('should invert settingsPopupVisible', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.closeSettingsPopover();

    fixture.detectChanges();
    expect(component.settingsPopupVisible).toBeFalsy();

    component.openSettingsPopover();
    fixture.detectChanges();

    expect(component.settingsPopupVisible).toBeTruthy();
  });

  it('clickItemManagerLink() should trigger a router navigation to /mycontent ', fakeAsync(async () => {
    // Arrange
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigateByUrl');
    const fakeEvent = { stopImmediatePropagation() { } } as Event;

    // Act
    component.clickItemManagerLink(fakeEvent);
    flush();
    fixture.detectChanges();

    // Assert
    expect(routerSpy).toHaveBeenCalledWith('/mycontent');
    expect(component.userSettingsPopupVisible).toBeFalsy();
  }));

  using.cases('contacts', 'sites')
  .it('clickLink() should trigger a router navigation to the received route', fakeAsync(async (route) => {
    // Arrange
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigateByUrl');
    const fakeEvent = { stopImmediatePropagation() { } } as Event;

    // Act
    component.clickLink(fakeEvent, route);
    flush();
    fixture.detectChanges();

    // Assert
    expect(routerSpy).toHaveBeenCalledWith(`/${route}`);
    expect(component.userSettingsPopupVisible).toBeFalsy();
  }));

  it('should set industry', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.companySettings$ = of(<any>{ industry: 'Electrical' });

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.industry).toEqual('Electrical');
  });

  // devnote: this was originally meant to test when there was a company settings flag on the settings cog
  it('should render settings cog and the user settings menu', () => {

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>>of(<any>{
      TruEst_MCAA_Labor: true,
      TruEst_LMP: false,
      TruEst_ContractManagement: true
      });

    fixture.detectChanges();

    const settingsCog: HTMLElement = fixture.debugElement.query(By.css('#settings-cog')).nativeElement;
    const userSettings: HTMLElement = fixture.debugElement.query(By.css('#userSettings')).nativeElement;

    const menuItemsUnderSettingsCog = fixture.debugElement.queryAll(By.css('#settings-cog-popover > div > a'));

    expect(settingsCog).toBeTruthy();
    expect(userSettings).toBeTruthy();
    expect(menuItemsUnderSettingsCog.length).toBe(5);
    expect(menuItemsUnderSettingsCog[0].nativeElement.id).toBe('companySettingsMenuLink');
    expect(menuItemsUnderSettingsCog[1].nativeElement.id).toBe('contactsMenuLink');
    expect(menuItemsUnderSettingsCog[2].nativeElement.id).toBe('sitesMenuLink');
    expect(menuItemsUnderSettingsCog[3].nativeElement.id).toBe('itemManagerMenuLink');
    expect(menuItemsUnderSettingsCog[4].nativeElement.id).toBe('ampMenuLink');
  });

  it('should render graphical takeoff settings when TruEst_LC_Settings is true', () => {

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    component.isSettingsEnabled$ = of(true);
    fixture.detectChanges();
    const graphicalTakeoffSettings: HTMLElement = fixture.debugElement.nativeElement.querySelector('#graphicalTakeoffSettingsMenuLink');
    expect(graphicalTakeoffSettings).toBeTruthy();
  });

  it('should remove graphical takeoff settings when TruEst_LC_Settings is false', () => {

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    component.isSettingsEnabled$ = of(false);

    fixture.detectChanges();
    const graphicalTakeoffSettings: HTMLElement = fixture.debugElement.nativeElement.querySelector('#graphicalTakeoffSettingsMenuLink');
    expect(graphicalTakeoffSettings).toBeFalsy();
  });

  it('should set the accountManagementURI with ampURI when TruEst_LMP flag is false', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>>of({
      TruEst_LMP: false
    });

    fixture.detectChanges();

    const href = fixture.debugElement.query(By.css('#ampMenuLink')).nativeElement.getAttribute('href');

    expect(href).toBe(component.ampURI);
  });

  it('should set the accountManagementURI with lmpURI when TruEst_LMP flag is true', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>>of({
      TruEst_LMP: true
    });

    fixture.detectChanges();

    const href = fixture.debugElement.query(By.css('#lmpMenuLink')).nativeElement.getAttribute('href');

    expect(href).toBe(component.lmpURI);
  });

  describe('Aptrinsic Bot', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.featureToggleData$ = <Observable<FeatureToggleData>>of({
        TruEst_MCAA_Labor: true
      });
    });

    it('should call aptrinsicBot with parameter start', () => {
      let aptrinsicSpy = spyOn(mockAptrinsic, 'aptrinsicBot');

      component.startGainsightBot();

      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(aptrinsicSpy.calls.argsFor(1)[0]).toEqual('start');
    });

    it('should call aptrinsicBot with parameter get', () => {
      let aptrinsicSpy = spyOn(mockAptrinsic, 'aptrinsicBot');

      component.getGainsightBot();

      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(aptrinsicSpy.calls.argsFor(2)[0]).toEqual('get');
    });

    it('should call aptrinsicBot with parameter hide', () => {
      let aptrinsicSpy = spyOn(mockAptrinsic, 'aptrinsicBot');

      component.hideGainsightBot();

      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(aptrinsicSpy.calls.argsFor(0)[0]).toEqual('hide');
    });
  });

  describe('Gainsight Menu Booleans', () => {
    let startSpy: jasmine.Spy;
    let getSpy: jasmine.Spy;
    let hideSpy: jasmine.Spy;

    beforeEach(() => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.featureToggleData$ = <Observable<FeatureToggleData>>of({
        TruEst_MCAA_Labor: true
      });

      startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {
        component.isGainsightBotStarted = true;
        component.isGainsightBotShown = true;
      });
      getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = true;
      });
      hideSpy = spyOn(component, 'hideGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = false;
      });
    });
    it('should start the gainsight bot if it has not already started and should not call getGainsightBot', () => {
      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      fixture.detectChanges();

      const gainsightIcon = fixture.debugElement.query(By.css('#gainsight-menu-bot'));
      gainsightIcon.triggerEventHandler('click', null);

      fixture.detectChanges();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
      expect(startSpy).toHaveBeenCalled();
      expect(getSpy).not.toHaveBeenCalled();
    });

    it('should get the gainsight bot if it has already started but not shown and should not call startGainsightBot', () => {
      component.isGainsightBotStarted = true;
      component.isGainsightBotShown = false;

      fixture.detectChanges();

      const gainsightIcon = fixture.debugElement.query(By.css('#gainsight-menu-bot'));
      gainsightIcon.triggerEventHandler('click', null);

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
      expect(startSpy).not.toHaveBeenCalled();
      expect(getSpy).toHaveBeenCalled();
    });

    it('should hide the gainsight bot if it is started and shown', () => {
      component.isGainsightBotStarted = true;
      component.isGainsightBotShown = true;

      fixture.detectChanges();

      const gainsightIcon = fixture.debugElement.query(By.css('#gainsight-menu-bot'));
      gainsightIcon.triggerEventHandler('click', null);

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeFalsy();
      expect(startSpy).not.toHaveBeenCalled();
      expect(getSpy).not.toHaveBeenCalled();
      expect(hideSpy).toHaveBeenCalled();
    });

    it('StartGainsightBotDone should set isGainsightBotStarted and isGainsightBotShown to true', () => {
      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      component.startGainsightBotDone();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
    });

    it('GetGainsightBotDone should set isGainsightBotShown to true', () => {
      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      component.getGainsightBotDone();

      expect(component.isGainsightBotStarted).toBeFalsy();
      expect(component.isGainsightBotShown).toBeTruthy();
    });
  });

  describe('MCAA Settings', () => {
    it('should call router.navigate when  "addMcaaToken()" is called', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      const routerStub = TestBed.inject(Router);
      const routerSpy = spyOn(routerStub, 'navigate');
      fixture.detectChanges();

      component.addMcaaToken();

      expect(routerSpy).toHaveBeenCalledWith(['/mcaaauthentication']);
    });

    it('should set is popupvisible to false when  "addMcaaToken()" is called', () => {
      const routerStub = TestBed.inject(Router);
      const navigateSpy = spyOn(routerStub, 'navigate');
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      component.userSettingsPopupVisible = true;

      fixture.detectChanges();
      component.addMcaaToken();

      expect(component.userSettingsPopupVisible).toEqual(false);
      expect(navigateSpy).toHaveBeenCalled();
    });

    it('should display "Add MCAA Token" when no MCAA token is set', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.mcaaToken$ = new BehaviorSubject<string>(undefined);
      fixture.detectChanges();

      const mcaaTokenButton = fixture.debugElement.nativeElement.querySelector("[data-test='mcaa-token-button']");
      expect(mcaaTokenButton.innerHTML).toContain('Add MCAA Token');
    });

    it('should display "Update MCAA Token" when an MCAA token is set', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.mcaaToken$ = new BehaviorSubject<string>("test-token");
      fixture.detectChanges();

      const mcaaTokenButton = fixture.debugElement.nativeElement.querySelector("[data-test='mcaa-token-button']");
      expect(mcaaTokenButton.innerHTML).toContain('Update MCAA Token');
    });

    it('should display linked date when an MCAA token has not expired', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.mcaaToken$ = new BehaviorSubject<string>('test-token');
      component.mcaaLinkDate$ = new BehaviorSubject<Date>(new Date('2019-12-31'));
      component.mcaaExpired$ = new BehaviorSubject<boolean>(false);
      fixture.detectChanges();

      const mcaaLinkDateLabel = fixture.debugElement.nativeElement.querySelector("[data-test='mcaa-link-date']");
      expect(mcaaLinkDateLabel.innerHTML).toContain('Linked ');
    });

    it('should display linked date when an MCAA token has expired', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;

      component.mcaaToken$ = new BehaviorSubject<string>('test-token');
      component.mcaaLinkDate$ = new BehaviorSubject<Date>(new Date('2018-01-01'));
      component.mcaaExpired$ = new BehaviorSubject<boolean>(true);
      fixture.detectChanges();

      const mcaaLinkDateLabel = fixture.debugElement.nativeElement.querySelector("[data-test='mcaa-link-date']");
      expect(mcaaLinkDateLabel.innerHTML).toContain('Key expired');
    });

    it('should return the Trimble Admin ', () => {
      storeState.mepauthenticate.token = <SessionToken>{ uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: ['theron-admin'], jwt: null }

      const result = mepAuthenticateQuery.isTrimbleAdmin(storeState);
      expect(result).toBeTruthy();
    });

    it('should set clickedInside true when clickedInside() is called', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.clickInside();

      expect(component.clickedInside).toBeTruthy();
    });

    it('should set clickedInside false when clickout() is called', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      component.clickedInside = true;

      fixture.detectChanges();
      component.clickout({ event: "e" });

      expect(component.clickedInside).toBeFalsy();
    });

    it('should set clickedInside and popupVisible false when clickout() is called and clickedInside is false', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      component.clickedInside = false;

      fixture.detectChanges();
      component.clickout({ event: "e" });

      expect(component.clickedInside).toBeFalsy();
      expect(component.userSettingsPopupVisible).toBeFalsy();
    });
  });

  it('should set new application navigation observable based on new application feature from license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewApplicationNavigation$ = of(true);
    const emits = [];

    const fixture = TestBed.createComponent(SettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual(true);
  });

  it('should render the user settings menu with company settings and account management when TruEst_NewApplicationNavigation flag is true', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>>of(<any>{
      TruEst_MCAA_Labor: true,
      TruEst_LMP: false,
      TruEst_NewApplicationNavigation: true,
    });

    fixture.detectChanges();

    const userSettings: HTMLElement = fixture.debugElement.query(By.css('#userSettings')).nativeElement;

    const menuItemsUnderUserSettingsCog = fixture.debugElement.queryAll(By.css('#user-settings-popover > div > a'));

    expect(userSettings).toBeTruthy();
    expect(menuItemsUnderUserSettingsCog.length).toBe(3);
    expect(menuItemsUnderUserSettingsCog[0].nativeElement.id).toBe('companySettingsMenuLink');
    expect(menuItemsUnderUserSettingsCog[1].nativeElement.id).toBe('ampMenuLink');
    expect(menuItemsUnderUserSettingsCog[2].nativeElement.id).toBe('termsMenuLink');
  });

  it('should render the user settings menu without company settings and account management when TruEst_NewApplicationNavigation flag is false', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>>of(<any>{
      TruEst_MCAA_Labor: true,
      TruEst_LMP: false,
      TruEst_NewApplicationNavigation: false,
    });

    fixture.detectChanges();

    const userSettings: HTMLElement = fixture.debugElement.query(By.css('#userSettings')).nativeElement;

    const menuItemsUnderUserSettingsCog = fixture.debugElement.queryAll(By.css('#user-settings-popover > div > a'));

    expect(userSettings).toBeTruthy();
    expect(menuItemsUnderUserSettingsCog.length).toBe(1);
    expect(menuItemsUnderUserSettingsCog[0].nativeElement.id).toBe('termsMenuLink');
  });

  describe('isSettingsEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Settings: value } });
        fixture = TestBed.createComponent(SettingsMenuComponent);
        component = fixture.componentInstance;

        expect(component.isSettingsEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
