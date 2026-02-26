import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageHeaderComponent } from './home-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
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
    authenticationState$ = new BehaviorSubject({
      hasBasicAccess: true,
      hasExtendedAccess: false,
      isAuthenticated: true,
    });
    
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const downloadFilesFacadeMock = MockService(Vendorweb3dDownloadFilesFacade, {
      downloadsList$: of({ items: [], screenType: '', addedItemsCount: null  }),
    });

    const userAccessLevelFacadeMock: Partial<UserAccessLevelFacade> = {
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
        provideZoneChangeDetection()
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
        hasBasicAccess: false,
        hasExtendedAccess: false,
        isAuthenticated: false,
      });

      fixture.detectChanges();

      expect(component.hasBasicAccess).toBe(false);
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);
    });

     it('should set hasBasicAccess to true when user is authenticated with TID but no license', () => {
      authenticationState$.next({
        hasBasicAccess: true,
        hasExtendedAccess: false,
        isAuthenticated: true,
      });

      fixture.detectChanges();

      expect(component.hasBasicAccess).toBe(true);
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);
    });
    
    it('should set hasExtendedAccess to true when user is authenticated and has license', () => {
      authenticationState$.next({
        hasBasicAccess: false,
        hasExtendedAccess: true,
        isAuthenticated: true,
      });

      fixture.detectChanges();

      expect(component.hasBasicAccess).toBe(false);
      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
    });

    it('should update properties when authentication state changes over time', () => {
      authenticationState$.next({
        hasBasicAccess: false,
        hasExtendedAccess: false,
        isAuthenticated: false,
      });

      fixture.detectChanges();

      expect(component.hasBasicAccess).toBe(false);
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);

      authenticationState$.next({
        hasBasicAccess: true,
        hasExtendedAccess: false,
        isAuthenticated: true,
      });

      fixture.detectChanges();
      
      expect(component.hasBasicAccess).toBe(true);
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);

      authenticationState$.next({
        hasBasicAccess: false,
        hasExtendedAccess: true,
        isAuthenticated: true,
      });

      fixture.detectChanges();
      
      expect(component.hasBasicAccess).toBe(false);
      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
    });
  });
});
