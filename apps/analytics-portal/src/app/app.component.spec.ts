import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import * as moment from 'moment';
import { IdentityService } from './services/identity.service';
import { environment } from '../environments/environment';
import { MockIdentityService } from '../testing/mocks/mock-identity-service';
import { MockModalService } from '../testing/mocks/mock-modal.service';
import { MockStateService } from '../testing/mocks/mock-state.service';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';
import { StateService } from './services/state.service';
import { RefreshTokenComponent } from './shared/refresh-token/refresh-token.component';
import { ModalService } from './services/modal.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let router: Router;

  beforeEach(() => {
    class MockAuthService { };

    TestBed.configureTestingModule({
      declarations: [
        AppComponent
      ],
      providers: [
        { provide: StateService, asClass: MockStateService },
        { provide: IdentityService, asClass: MockIdentityService},
        { provide: ModalService, asClass: MockModalService },
        provideZoneChangeDetection()
      ],
      imports: [AppModule, RouterTestingModule.withRoutes([])]
    });
    jest.useFakeTimers();
    jest.setSystemTime(new Date());
    fixture = TestBed.createComponent(AppComponent);
    router = TestBed.inject(Router);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    jest.useRealTimers();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should set four subscriptions when calling ngOnInit', () => {
    expect(component.subscriptions.length).toEqual(4);
  });

  it('should call unsubscribeSubscriptiosn on ngOnDestroy', () => {
    const unsubSpy = jest.spyOn(component.lifeCycleService, 'unsubscribeSubscriptions');
    component.ngOnDestroy();
    expect(unsubSpy).toHaveBeenCalled();
  });

  it('should toggle isSidebarOpen when calling setIsSidebarOpen', () => {
    component.setIsSidebarOpen(true);
    expect(component.isSidebarOpen).toEqual(true);
    component.setIsSidebarOpen(false);
    expect(component.isSidebarOpen).toEqual(false);
  });

  it('should show a modal window when showModalRefreshToken is called', () => {
    component.showModalRefreshToken();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(expect.any(RefreshTokenComponent));
    // component.bsModalRef.hide();
  });

  // eslint-disable-next-line max-len
  it('should set properties to false when calling evaluateHeaderFooterAndNavVisibility while hideHeaderFooterAndNav is true', () => {
    component.hideHeaderFooterAndNav = true;
    component.evaluateHeaderFooterAndNavVisibility();
    expect(component.showAuthenticatedFooter).toEqual(false);
    expect(component.showAuthenticatedHeader).toEqual(false);
    expect(component.showAuthenticatedNavigation).toEqual(false);
    expect(component.showUnauthenticatedFooter).toEqual(false);
    expect(component.showUnauthenticatedHeader).toEqual(false);
  });

  // eslint-disable-next-line max-len
  it('should set properties appropriately when calling evaluateHeaderFooterAndNavVisibility while hideHeaderFooterAndNav is false and isAuthenticated is false', () => {
    component.hideHeaderFooterAndNav = false;
    component.isAuthenticated = false;
    component.evaluateHeaderFooterAndNavVisibility();
    expect(component.showAuthenticatedFooter).toEqual(false);
    expect(component.showAuthenticatedHeader).toEqual(false);
    expect(component.showAuthenticatedNavigation).toEqual(false);
    expect(component.showUnauthenticatedFooter).toEqual(true);
    expect(component.showUnauthenticatedHeader).toEqual(true);
  });

  // eslint-disable-next-line max-len
  it('should set properties appropriately when calling evaluateHeaderFooterAndNavVisibility while hideHeaderFooterAndNav is false and isAuthenticated is true', () => {
    component.hideHeaderFooterAndNav = false;
    component.isAuthenticated = true;
    component.evaluateHeaderFooterAndNavVisibility();
    expect(component.showAuthenticatedFooter).toEqual(true);
    expect(component.showAuthenticatedHeader).toEqual(true);
    expect(component.showAuthenticatedNavigation).toEqual(true);
    expect(component.showUnauthenticatedFooter).toEqual(false);
    expect(component.showUnauthenticatedHeader).toEqual(false);
  });

  it('should hide refresh modal on Navigation', () => {
    component.stateService.refreshModalIsOpen = true;
    router.navigateByUrl('');
    expect(component.stateService.refreshModalIsOpen).toBe(false);
  });

  it('should logout the user after the tokenTimeout', () => {
    const spy = jest.spyOn(component.identityService, 'logout');
    const now = moment(new Date());
    component.stateService.setTokenTimeout(now);
    component.stateService.setIdToken('test');
    jest.advanceTimersByTime(2*5000 + 1);
    expect(spy).toHaveBeenCalled();
  });

  it('should show the refresh token modal after the warning time', () => {
    const spy = jest.spyOn(component, 'showModalRefreshToken');
    const now = moment(new Date());
    component.stateService.setTokenTimeout(
      now.add(environment.warningBeforeLogoutLengthInMilliseconds)
    );
    component.isAuthenticated = true;
    component.stateService.refreshModalIsOpen = false;
    jest.advanceTimersByTime(5000 + 1);
    expect(spy).toHaveBeenCalled();
  });

  it('should refresh acess token on refreshEvent', () => {
    const spy = jest.spyOn(component.identityService, 'refreshAcessToken');
    component.showModalRefreshToken();
    component.bsModalRef.content.refreshEvent.emit(1);
    expect(spy).toHaveBeenCalled();
  });
});
