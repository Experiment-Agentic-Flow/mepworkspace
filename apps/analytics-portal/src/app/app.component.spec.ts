import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BsModalService } from 'ngx-bootstrap/modal';
import { of, Subscription } from 'rxjs';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';
import { StateService } from './services/state.service';
import { RefreshTokenComponent } from './shared/refresh-token/refresh-token.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let router: Router;

  beforeEach(() => {
    class MockAuthService { };
    class MockStateService { };

    TestBed.configureTestingModule({
      declarations: [
        AppComponent,
      ],
      providers: [
        { provide: StateService, asClass: MockStateService },
        BsModalService
      ],
      imports: [AppModule, RouterTestingModule.withRoutes([])]
    });

    fixture = TestBed.createComponent(AppComponent);
    router = TestBed.inject(Router);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should set four subscriptions when calling ngOnInit', () => {
    expect(component.subscriptions.length).toEqual(4);
  });

  it('should unsubscribe from all subscriptions when calling ngOnDestroy', () => {
    component.subscriptions.push(of('test').subscribe(() => {
      component.ngOnDestroy();
      component.subscriptions.forEach((s: Subscription) => {
        expect(s.closed).toEqual(true);
      });
    }));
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
    expect(component.bsModalRef.content).toEqual(jasmine.any(RefreshTokenComponent));
    component.bsModalRef.hide();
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
});
