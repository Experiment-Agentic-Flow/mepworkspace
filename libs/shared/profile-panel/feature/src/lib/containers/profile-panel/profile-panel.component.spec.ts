import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfilePanelComponent } from './profile-panel.component';
import { ProfileFacade, MY_TRIMBLE_PROFILE_URL } from '@hcworkspace/shared/profile-panel/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, WritableSignal } from '@angular/core';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';
import { MockService } from 'ng-mocks';

describe('ProfilePanelComponent', () => {
  let component: ProfilePanelComponent;
  let fixture: ComponentFixture<ProfilePanelComponent>;
  let mockProfileFacade: ProfileFacade;
  let mockToastService: MepToastService;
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

    await TestBed.configureTestingModule({
      imports: [
        ProfilePanelComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              profilePanel: {
                profile: {
                  error: 'An error occurred loading profile',
                  manageTrimbleId: 'Manage Trimble ID',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        { provide: ProfileFacade, useValue: mockProfileFacade },
        { provide: MepToastService, useValue: mockToastService },
        { provide: MY_TRIMBLE_PROFILE_URL, useValue: 'https://test.myprofile.trimble.com' },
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

      expect(mockToastService.error).toHaveBeenCalledWith('An error occurred loading profile');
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

    it('should render profile display when panel is open', () => {
      fixture.componentRef.setInput('isOpen', true);
      (mockProfileFacade.profile as WritableSignal<UserProfile | null>).set(mockProfile);
      fixture.detectChanges();

      const profileDisplay = fixture.nativeElement.querySelector('mep-profile-display');

      expect(profileDisplay).toBeTruthy();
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
});
