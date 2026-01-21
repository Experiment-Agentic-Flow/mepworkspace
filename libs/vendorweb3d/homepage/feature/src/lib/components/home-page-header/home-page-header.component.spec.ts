import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageHeaderComponent } from './home-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { UserAccessLevelFacade, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('HomePageHeaderComponent', () => {
  let component: HomePageHeaderComponent;
  let fixture: ComponentFixture<HomePageHeaderComponent>;
  let popupControlService: PopupControlService;
  let userAccessLevelFacade: UserAccessLevelFacade;
  let router: Router;
  let authenticationState$: BehaviorSubject<any>;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const downloadFilesFacadeMock = MockService(Vendorweb3dDownloadFilesFacade, {
      downloadsList$: of({ items: [], screenType: '', addedItemsCount: null  }),
    });

    authenticationState$ = new BehaviorSubject({
      hasExtendedAccess: false,
      isAuthenticated: true,
      isAuthenticatedWithTIDButNoLicense: true,
    });

    const userAccessLevelFacadeMock: Partial<UserAccessLevelFacade> = {
      hasExtendedAccess$: of(false),
      hasUnlicensedTIDAccess$: of(true),
      isAuthenticated$: of(true),
      authenticationState$: authenticationState$.asObservable(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [HomePageHeaderComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
        { provide: UserAccessLevelFacade, useValue: userAccessLevelFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    userAccessLevelFacade = TestBed.inject(UserAccessLevelFacade);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup on popupControlService with correct parameters when openDownloadsPopup is called', () => {
    component.openDownloadsPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
  });

  it('should call switchPopup on popupControlService with correct parameters when openSingInPopup is called', () => {
    component.openSingInPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.SignIn);
  });

  it('should set hasExtendedAccess to false initially', () => {
    expect(component.hasExtendedAccess).toBe(false);
  });

  it('should navigate to login when login is called', () => {
    component.login();

    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });

  describe('authentication state subscription', () => {
    it('should set initial state when user is not authenticated', () => {
      authenticationState$.next({
        hasExtendedAccess: false,
        isAuthenticated: false,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      fixture.detectChanges();

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should set hasExtendedAccess to true when user is authenticated and has license', () => {
      authenticationState$.next({
        hasExtendedAccess: true,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      fixture.detectChanges();

      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should set isAuthenticatedWithTIDButNoLicense to true when user is authenticated with TID but no license', () => {
      authenticationState$.next({
        hasExtendedAccess: false,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: true,
      });

      fixture.detectChanges();

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);
    });

    it('should update properties when authentication state changes over time', () => {
      authenticationState$.next({
        hasExtendedAccess: false,
        isAuthenticated: false,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      fixture.detectChanges();

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);

      authenticationState$.next({
        hasExtendedAccess: false,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: true,
      });

      fixture.detectChanges();
      
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);

      authenticationState$.next({
        hasExtendedAccess: true,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      fixture.detectChanges();
      
      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });
  });
});
