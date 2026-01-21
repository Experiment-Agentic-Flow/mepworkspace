import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralPageHeaderComponent } from './general-page-header.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { UserAccessLevelFacade, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('GeneralPageHeaderComponent', () => {
  let component: GeneralPageHeaderComponent;
  let fixture: ComponentFixture<GeneralPageHeaderComponent>;
  let popupControlService: PopupControlService;
  let router: Router;
  let authenticationStateSubject: BehaviorSubject<{
    hasExtendedAccess: boolean;
    isAuthenticated: boolean;
    isAuthenticatedWithTIDButNoLicense: boolean;
  }>;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    authenticationStateSubject = new BehaviorSubject({
      hasExtendedAccess: true,
      isAuthenticated: true,
      isAuthenticatedWithTIDButNoLicense: false,
    });

    const mockUserAccessLevelFacade = {
      authenticationState$: authenticationStateSubject.asObservable(),
    };

    const downloadFilesFacadeMock = {
      downloadsList$: of({ items: [{ name: 'file1' }, { name: 'file2' }], screenType: '' }),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [GeneralPageHeaderComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: UserAccessLevelFacade, useValue: mockUserAccessLevelFacade },
        { provide: Router, useValue: routerMock },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneralPageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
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
  
    it('should set isUserAuthenticated to true initially from facade', () => {
    expect(component.hasExtendedAccess).toBe(true);
  });

  it('should navigate to login when login is called', () => {
    component.login();
    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });

  it('should update downloadListLength on init', () => {
    component.ngOnInit();
    expect(component.downloadListLength).toBe(2);
  });

  it('should clean up subscriptions on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  describe('authentication state subscription', () => {
    it('should set authentication properties from authenticationState$ on init', () => {
      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should update properties when user has extended access', () => {
      authenticationStateSubject.next({
        hasExtendedAccess: true,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should update properties when user is authenticated with TID but no license', () => {
      authenticationStateSubject.next({
        hasExtendedAccess: false,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: true,
      });

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);
    });

    it('should update properties when user is not authenticated', () => {
      authenticationStateSubject.next({
        hasExtendedAccess: false,
        isAuthenticated: false,
        isAuthenticatedWithTIDButNoLicense: false,
      });

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should update properties when authentication state changes over time', () => {
      // Initial state: not authenticated
      authenticationStateSubject.next({
        hasExtendedAccess: false,
        isAuthenticated: false,
        isAuthenticatedWithTIDButNoLicense: false,
      });
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);

      // User authenticates with TID but no license
      authenticationStateSubject.next({
        hasExtendedAccess: false,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: true,
      });
      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);

      // User obtains license
      authenticationStateSubject.next({
        hasExtendedAccess: true,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: false,
      });
      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticated).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });
  });
});