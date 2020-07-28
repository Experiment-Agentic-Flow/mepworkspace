import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SettingsMenuComponent } from './settings-menu.component';
import { of, BehaviorSubject, Observable } from 'rxjs';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { Routes, Router } from '@angular/router';
import * as dialog from 'devextreme/ui/dialog';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { LogsComponent } from '@hcworkspace/logger';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockComponent } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { authQuery } from 'libs/persist/src/lib/+state/authenticate/auth.selectors';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AuthConfig } from '../config/auth.config';
import { AuthState, FeatureToggleData, SessionToken } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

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
  let fixture: ComponentFixture<SettingsMenuComponent>;
  let storeState: {
    auth: AuthState
  };

  beforeEach(() => {
    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent },
      { path: 'mcaaauthentication', component: FakeComponent },
      { path: 'itemmanager', component: FakeComponent }
    ];

    const appSettingsFacadeStub = <any>{
      companySettings$: of()
    };

    const licenseFacadeStub = <any>{
      featureMCAALabor$: of(true),
      featureFlagData$: of({
        TruEst_MCAA_Labor: true
      })
    };

    const authFacadeStub = {
      mcaaAuthDetails$: of({}),
      isAuthenticated$: of(true),
      get userName$() { return of(null); },
      logout() { }
    };

    const customerFacadeStub = {
      get selectedCustomer$() { return of(null); }
    };

    storeState = {
      auth: <any>{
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: AuthConfig, useValue: {} },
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

  it('should log out', () => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(dialog, 'custom').and.callThrough();
    const stub = TestBed.get(AuthFacade);
    spyOn(stub, 'logout');

    component.logout();
  });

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

  it('clickItemManagerLink() should trigger a router navigation to /itemmanager ', fakeAsync(async () => {
    // Arrange
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigateByUrl');
    const fakeEvent = { stopImmediatePropagation(){} } as Event;

    // Act
    component.clickItemManagerLink(fakeEvent);
    flush();
    fixture.detectChanges();

    // Assert
    expect(routerSpy).toHaveBeenCalledWith('/itemmanager');
    expect(component.userSettingsPopupVisible).toBeFalsy();
  }));

  it('should set industry', () => {
    const appSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    appSettingsFacade.companySettings$ = of(<any>{ industry: 'Electrical' });

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.industry).toEqual('Electrical');
  });

  it('should render settings cog and the user settings menu when company setting feature flag is switched on', () => {

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>> of({
      TruEst_MCAA_Labor: true,
      TruEst_CompanySetting: true,
      TRUEST_ITEMMANAGER: true
    });

    fixture.detectChanges();

    const settingsCog: HTMLElement = fixture.debugElement.query(By.css('#settings-cog')).nativeElement;
    const userSettings: HTMLElement = fixture.debugElement.query(By.css('#userSettings')).nativeElement;

    const menuItemsUnderSettingsCog = fixture.debugElement.queryAll(By.css('#settings-cog-popover > div > a'));

    expect(settingsCog).toBeTruthy();
    expect(userSettings).toBeTruthy();
    expect(menuItemsUnderSettingsCog.length).toBe(3);
    expect(menuItemsUnderSettingsCog[0].nativeElement.id).toBe('companySettingsMenuLink');
    expect(menuItemsUnderSettingsCog[1].nativeElement.id).toBe('itemManagerMenuLink');
    expect(menuItemsUnderSettingsCog[2].nativeElement.id).toBe('ampMenuLink');
  });

  it('should render old settings menu when company settings feature flag is switched off', () => {

    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;

    component.featureToggleData$ = <Observable<FeatureToggleData>> of({
      TruEst_MCAA_Labor: true,
    });

    fixture.detectChanges();

    const settingsCog = fixture.debugElement.query(By.css('#settings-cog'));
    const userSettings: HTMLElement = fixture.debugElement.query(By.css('#userSettings')).nativeElement;

    expect(settingsCog).toBeFalsy();
    expect(userSettings).toBeTruthy();
  });

  describe('MCAA Settings', () => {
    it('should call router.navigate when  "addMcaaToken()" is called', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      const routerStub = TestBed.get(Router);
      const routerSpy = spyOn(routerStub, 'navigate');
      fixture.detectChanges();

      component.addMcaaToken();

      expect(routerSpy).toHaveBeenCalledWith(['/mcaaauthentication'])
    });

    it('should set is popupvisible to false when  "addMcaaToken()" is called', () => {

      const routerStub = TestBed.get(Router);
      spyOn(routerStub, 'navigate');
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      component.userSettingsPopupVisible = true;

      fixture.detectChanges();
      component.addMcaaToken();

      expect(component.userSettingsPopupVisible).toEqual(false);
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
      storeState.auth.token = <SessionToken> { uuid: 'id', expires: null, accessToken: 'token', idToken: null, name: null, email: null, roles: ['theron-admin'], jwt:  null }

      const result = authQuery.isTrimbleAdmin(storeState);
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
      component.clickout({event: "e"});

      expect(component.clickedInside).toBeFalsy();
    });

    it('should set clickedInside and popupVisible false when clickout() is called and clickedInside is false', () => {
      fixture = TestBed.createComponent(SettingsMenuComponent);
      component = fixture.componentInstance;
      component.clickedInside = false;

      fixture.detectChanges();
      component.clickout({event: "e"});

      expect(component.clickedInside).toBeFalsy();
      expect(component.userSettingsPopupVisible).toBeFalsy();
    });
  });
});


