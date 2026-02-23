import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileDetailsComponent } from './user-profile-details.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';

describe('UserProfileDetailsComponent', () => {
  let component: UserProfileDetailsComponent;
  let fixture: ComponentFixture<UserProfileDetailsComponent>;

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
        UserProfileDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
          preloadLangs: true,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfileDetailsComponent);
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

  describe('handleManageTrimbleIdClick', () => {
    it('should emit manageTrimbleIdClick event', () => {
      const manageTrimbleIdClickSpy = jest.fn();
      component.manageTrimbleIdClick.subscribe(manageTrimbleIdClickSpy);

      component.handleManageTrimbleIdClick();

      expect(manageTrimbleIdClickSpy).toHaveBeenCalled();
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
    it('should emit manageTrimbleIdClick when handleManageTrimbleIdClick is called', () => {
      const manageTrimbleIdClickSpy = jest.fn();
      component.manageTrimbleIdClick.subscribe(manageTrimbleIdClickSpy);

      component.handleManageTrimbleIdClick();

      expect(manageTrimbleIdClickSpy).toHaveBeenCalledTimes(1);
    });
  });
});
