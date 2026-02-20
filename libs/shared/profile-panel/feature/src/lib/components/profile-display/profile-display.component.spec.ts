import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileDisplayComponent } from './profile-display.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';

describe('ProfileDisplayComponent', () => {
  let component: ProfileDisplayComponent;
  let fixture: ComponentFixture<ProfileDisplayComponent>;

  const mockProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
  } as UserProfile;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProfileDisplayComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              profilePanel: {
                profile: {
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
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDisplayComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('profile', null);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getNames', () => {
    it('should return first and last name when profile exists', () => {
      fixture.componentRef.setInput('profile', mockProfile);

      const result = component.getNames();

      expect(result).toEqual(['John', 'Doe']);
    });

    it('should return null when profile is null', () => {
      fixture.componentRef.setInput('profile', null);

      const result = component.getNames();

      expect(result).toBeNull();
    });
  });

  describe('getFullName', () => {
    it('should return full name when profile exists', () => {
      fixture.componentRef.setInput('profile', mockProfile);

      const result = component.getFullName();

      expect(result).toBe('John Doe');
    });

    it('should return empty string when profile is null', () => {
      fixture.componentRef.setInput('profile', null);

      const result = component.getFullName();

      expect(result).toBe('');
    });
  });

  describe('handleManageTidClick', () => {
    it('should emit manageTidClick event', () => {
      const manageTidClickSpy = jest.fn();
      component.manageTidClick.subscribe(manageTidClickSpy);

      component.handleManageTidClick();

      expect(manageTidClickSpy).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should not render content when profile is null', () => {
      fixture.componentRef.setInput('profile', null);
      fixture.detectChanges();

      const profileContent = fixture.nativeElement.querySelector('.profile-content');
      expect(profileContent).toBeNull();
    });

    it('should render profile content when profile exists', () => {
      fixture.componentRef.setInput('profile', mockProfile);
      fixture.detectChanges();

      const profileContent = fixture.nativeElement.querySelector('.profile-content');
      expect(profileContent).toBeTruthy();
    });
  });

  describe('outputs', () => {
    it('should emit manageTidClick when handleManageTidClick is called', () => {
      const manageTidClickSpy = jest.fn();
      component.manageTidClick.subscribe(manageTidClickSpy);

      component.handleManageTidClick();

      expect(manageTidClickSpy).toHaveBeenCalledTimes(1);
    });
  });
});
