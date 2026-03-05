import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfilePanelComponent } from './user-profile-panel.component';
import {
  UserProfileFacade,
  MY_TRIMBLE_PROFILE_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
} from '@hcworkspace/shared/user-profile/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { signal, WritableSignal } from '@angular/core';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';
import { of } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { MockComponent, MockService } from 'ng-mocks';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { UserProfileLinksComponent } from '../../components/user-profile-links/user-profile-links.component';
import { Router } from '@angular/router';

describe('UserProfilePanelComponent', () => {
  let component: UserProfilePanelComponent;
  let fixture: ComponentFixture<UserProfilePanelComponent>;
  let mockProfileFacade: UserProfileFacade;
  let mockToastService: MepToastService;
  let mockAuthenticateApi: AuthenticateApi;
  let mockDialogService: MepDialogService;
  let consoleErrorSpy: jest.SpyInstance;
  let windowOpenSpy: jest.SpyInstance;
  let routerMock: Partial<Router>;

  const mockProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountId: 'account-123',
  };

  beforeEach(async () => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    mockProfileFacade = MockService(UserProfileFacade, {
      profile: signal<UserProfile | null>(null),
      error: signal<string | null>(null),
      loadUserProfile: jest.fn(),
    });

    mockToastService = MockService(MepToastService, {
      error: jest.fn(),
    });

    mockAuthenticateApi = MockService(AuthenticateApi, {
      hasIdToken: signal(true),
      logout: jest.fn(),
    });

    mockDialogService = MockService(MepDialogService, {
      customDialog: jest.fn().mockReturnValue({
        afterClosed$: of(false),
      }),
    });

    routerMock = { navigate: jest.fn() } as Partial<Router>;
    windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

    await TestBed.configureTestingModule({
      imports: [
        UserProfilePanelComponent,
        MockComponent(UserProfileLinksComponent),
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: UserProfileFacade, useValue: mockProfileFacade },
        { provide: MepToastService, useValue: mockToastService },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: MepDialogService, useValue: mockDialogService },
        { provide: MY_TRIMBLE_PROFILE_URL, useValue: 'https://test.myprofile.trimble.com' },
        { provide: TRIMBLE_PRIVACY_NOTICE_URL, useValue: 'https://test.trimble.com/privacy' },
        { provide: TRIMBLE_TERMS_OF_USE_URL, useValue: 'https://test.trimble.com/terms' },
        { provide: TRIMBLE_CA_NOTICE_URL, useValue: 'https://test.trimble.com/ca-notice' },
        { provide: TRIMBLE_PRIVACY_CHOICES_URL, useValue: 'https://test.trimble.com/privacy-choices' },
        { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
        {
          provide: ApplicationSettingsApi,
          useFactory: () => MockService(ApplicationSettingsApi, { region: signal<Region>(null) }),
        },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfilePanelComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', false);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call loadUserProfile on init', () => {
      fixture.detectChanges();

      expect(mockProfileFacade.loadUserProfile).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should show toast when error occurs and panel is open', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      // Trigger error after panel is open
      (mockProfileFacade.error as WritableSignal<string | null>).set('API Error');
      fixture.detectChanges();

      expect(mockToastService.error).toHaveBeenCalledWith('userProfile.profile.error');
    });

    it('should not show toast when error occurs but panel is closed', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      // Trigger error while panel is closed
      (mockProfileFacade.error as WritableSignal<string | null>).set('API Error');
      fixture.detectChanges();

      expect(mockToastService.error).not.toHaveBeenCalled();
    });

    it('should not show toast when panel opens but no error', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(mockToastService.error).not.toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should not render profile details when panel is closed', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const profileDetails = fixture.nativeElement.querySelector('mep-user-profile-details');
      expect(profileDetails).toBeNull();
    });

    it('should render profile details, legal details when panel is open', async () => {
      fixture.componentRef.setInput('isOpen', true);
      (mockProfileFacade.profile as WritableSignal<UserProfile | null>).set(mockProfile);
      (mockProfileFacade.error as WritableSignal<string | null>).set(null);
      fixture.detectChanges();

      // Wait for transloco scope to load
      await fixture.whenStable();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('mep-user-profile-details');
      expect(overlay).toBeTruthy();

      const legalDetails = fixture.nativeElement.querySelector('mep-legal-details');
      expect(legalDetails).toBeTruthy();
    });
  });

  describe('handleManageTrimbleIdClick', () => {
    it('should open myTrimbleProfileUrl in new window', () => {
      const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation();

      component.handleManageTrimbleIdClick();

      expect(windowOpenSpy).toHaveBeenCalledWith('https://test.myprofile.trimble.com', '_blank');

      windowOpenSpy.mockRestore();
    });
  });

  describe('logout', () => {
    it('should call authenticationApi.logout when user confirms logout', () => {
      mockDialogService.customDialog = jest.fn().mockReturnValue({
        afterClosed$: of(true),
      });

      component.logout();

      expect(mockDialogService.customDialog).toHaveBeenCalled();
      expect(mockAuthenticateApi.logout).toHaveBeenCalled();
    });

    it('should not call authenticationApi.logout when user cancels logout', () => {
      mockDialogService.customDialog = jest.fn().mockReturnValue({
        afterClosed$: of(false),
      });

      component.logout();

      expect(mockDialogService.customDialog).toHaveBeenCalled();
      expect(mockAuthenticateApi.logout).not.toHaveBeenCalled();
    });
  });

  it('should open the MCAA url', () => {
    component.setMcaToken();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/mcaaauthentication']);
  });

  it('should open the company settings url', () => {
    component.regionSetting();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/companysettings']);
  });
});
