import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfilePanelComponent } from './profile-panel.component';
import {
  ProfileFacade,
  MY_TRIMBLE_PROFILE_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
} from '@hcworkspace/shared/profile-panel/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { signal, WritableSignal } from '@angular/core';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';
import { of } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { MockService } from 'ng-mocks';

describe('ProfilePanelComponent', () => {
  let component: ProfilePanelComponent;
  let fixture: ComponentFixture<ProfilePanelComponent>;
  let mockProfileFacade: ProfileFacade;
  let mockToastService: MepToastService;
  let mockAuthenticateApi: AuthenticateApi;
  let mockDialogService: MepDialogService;
  let consoleErrorSpy: jest.SpyInstance;

  const mockProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountId: 'account-123',
  };

  beforeEach(async () => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    mockProfileFacade = MockService(ProfileFacade, {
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

    await TestBed.configureTestingModule({
      imports: [
        ProfilePanelComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: ProfileFacade, useValue: mockProfileFacade },
        { provide: MepToastService, useValue: mockToastService },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: MepDialogService, useValue: mockDialogService },
        { provide: MY_TRIMBLE_PROFILE_URL, useValue: 'https://test.myprofile.trimble.com' },
        { provide: TRIMBLE_PRIVACY_NOTICE_URL, useValue: 'https://test.trimble.com/privacy' },
        { provide: TRIMBLE_TERMS_OF_USE_URL, useValue: 'https://test.trimble.com/terms' },
        { provide: TRIMBLE_CA_NOTICE_URL, useValue: 'https://test.trimble.com/ca-notice' },
        { provide: TRIMBLE_PRIVACY_CHOICES_URL, useValue: 'https://test.trimble.com/privacy-choices' },
        { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePanelComponent);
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

      expect(mockToastService.error).toHaveBeenCalledWith('profilePanel.profile.error');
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
    it('should not render profile display when panel is closed', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const profileDisplay = fixture.nativeElement.querySelector('mep-profile-display');
      expect(profileDisplay).toBeNull();
    });

    it('should render profile display when panel is open', async () => {
      fixture.componentRef.setInput('isOpen', true);
      (mockProfileFacade.profile as WritableSignal<UserProfile | null>).set(mockProfile);
      (mockProfileFacade.error as WritableSignal<string | null>).set(null);
      fixture.detectChanges();

      // Wait for transloco scope to load
      await fixture.whenStable();
      fixture.detectChanges();

      console.log('DOM:', fixture.nativeElement.innerHTML);

      const overlay = fixture.nativeElement.querySelector('mep-profile-display');
      expect(overlay).toBeTruthy();
    });
  });

  describe('handleManageTidClick', () => {
    it('should open myTrimbleProfileUrl in new window', () => {
      const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation();

      component.handleManageTidClick();

      expect(windowOpenSpy).toHaveBeenCalledWith('https://test.myprofile.trimble.com', '_blank');

      windowOpenSpy.mockRestore();
    });
  });

  describe('Legal section', () => {
    it('should have legalLinks array with correct structure', () => {
      expect(component.legalLinks).toHaveLength(4);
      expect(component.legalLinks).toEqual([
        {
          labelKey: 'legal.privacyNotice',
          url: 'https://test.trimble.com/privacy',
        },
        {
          labelKey: 'legal.termsOfUse',
          url: 'https://test.trimble.com/terms',
        },
        {
          labelKey: 'legal.caNotice',
          url: 'https://test.trimble.com/ca-notice',
        },
        {
          labelKey: 'legal.privacyChoices',
          url: 'https://test.trimble.com/privacy-choices',
          icon: '/assets/shared/images/privacy_icon.svg',
        },
      ]);
    });

    it('should have icon only for privacyChoices legal link', () => {
      const privacyChoicesLink = component.legalLinks.find((link) => link.labelKey === 'legal.privacyChoices');
      const otherLinks = component.legalLinks.filter((link) => link.labelKey !== 'legal.privacyChoices');

      expect(privacyChoicesLink?.icon).toBe('/assets/shared/images/privacy_icon.svg');
      otherLinks.forEach((link) => {
        expect(link.icon).toBeUndefined();
      });
    });

    it('should toggle legal section when clicked', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(component.isLegalExpanded()).toBe(false);

      component.toggleLegal();

      expect(component.isLegalExpanded()).toBe(true);

      component.toggleLegal();

      expect(component.isLegalExpanded()).toBe(false);
    });

    it('should open legal link in new window', () => {
      const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation();
      const testUrl = 'https://www.trimble.com/test';

      component.openLegalLink(testUrl);

      expect(windowOpenSpy).toHaveBeenCalledWith(testUrl, '_blank');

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
});
