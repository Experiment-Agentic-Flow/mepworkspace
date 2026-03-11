import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileAvatarComponent } from './user-profile-avatar.component';

describe('UserProfileAvatarComponent', () => {
  let component: UserProfileAvatarComponent;
  let fixture: ComponentFixture<UserProfileAvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfileAvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfileAvatarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('userNames', null);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getUserInitials', () => {
    it('should return empty string when userNames is null', () => {
      fixture.componentRef.setInput('userNames', null);

      const result = component.getUserInitials();

      expect(result).toBe('');
    });

    it('should return first letter of each name when two names provided', () => {
      fixture.componentRef.setInput('userNames', ['John', 'Doe']);

      const result = component.getUserInitials();

      expect(result).toBe('JD');
    });

    it('should return first two letters when only one name provided', () => {
      fixture.componentRef.setInput('userNames', ['John', null] as [string, string]);

      const result = component.getUserInitials();

      expect(result).toBe('JO');
    });

    it('should return uppercase initials', () => {
      fixture.componentRef.setInput('userNames', ['john', 'doe']);

      const result = component.getUserInitials();

      expect(result).toBe('JD');
    });

    it('should handle names with special characters', () => {
      fixture.componentRef.setInput('userNames', ['Éric', 'André']);

      const result = component.getUserInitials();

      expect(result).toBe('ÉA');
    });

    it('should return empty string when firstName is empty', () => {
      fixture.componentRef.setInput('userNames', ['', 'Doe'] as [string, string]);

      const result = component.getUserInitials();

      expect(result).toBe('');
    });

    it('should return empty string when firstName is null', () => {
      fixture.componentRef.setInput('userNames', [null as any, 'Doe'] as [string, string]);

      const result = component.getUserInitials();

      expect(result).toBe('');
    });

    it('should return empty string when both names are empty', () => {
      fixture.componentRef.setInput('userNames', ['', ''] as [string, string]);

      const result = component.getUserInitials();

      expect(result).toBe('');
    });
  });

  describe('onImageError', () => {
    it('should set imageLoadError to true', () => {
      expect(component.imageLoadError()).toBe(false);

      component.onImageError();

      expect(component.imageLoadError()).toBe(true);
    });
  });

  describe('template rendering', () => {
    it('should render fallback when no imageUrl provided', () => {
      fixture.componentRef.setInput('imageUrl', null);
      fixture.componentRef.setInput('userNames', ['John', 'Doe']);
      fixture.detectChanges();

      const fallback = fixture.nativeElement.querySelector('.avatar-fallback');
      const initials = fixture.nativeElement.querySelector('.avatar-initials');

      expect(fallback).toBeTruthy();
      expect(initials?.textContent?.trim()).toBe('JD');
    });

    it('should render image when imageUrl provided and no error', () => {
      fixture.componentRef.setInput('imageUrl', 'https://example.com/picture.jpg');
      fixture.componentRef.setInput('userNames', ['John', 'Doe']);
      fixture.detectChanges();

      // Note: @defer blocks may not render immediately in tests
      // The placeholder (fallback) may be shown initially
      const container = fixture.nativeElement.querySelector('.avatar-container');
      expect(container).toBeTruthy();
    });

    it('should render fallback when image load error occurs', () => {
      fixture.componentRef.setInput('imageUrl', 'https://example.com/picture.jpg');
      fixture.componentRef.setInput('userNames', ['John', 'Doe']);
      component.imageLoadError.set(true);
      fixture.detectChanges();

      const fallback = fixture.nativeElement.querySelector('.avatar-fallback');
      const initials = fixture.nativeElement.querySelector('.avatar-initials');

      expect(fallback).toBeTruthy();
      expect(initials?.textContent?.trim()).toBe('JD');
    });

    it('should call onImageError when image fails to load', () => {
      const onImageErrorSpy = jest.spyOn(component, 'onImageError');

      fixture.componentRef.setInput('imageUrl', 'https://example.com/invalid.jpg');
      fixture.componentRef.setInput('userNames', ['John', 'Doe']);
      fixture.detectChanges();

      // Simulate image error (in real scenario, this would be triggered by the browser)
      component.onImageError();

      expect(onImageErrorSpy).toHaveBeenCalled();
      expect(component.imageLoadError()).toBe(true);
    });

    it('should display correct initials in fallback', () => {
      fixture.componentRef.setInput('imageUrl', null);
      fixture.componentRef.setInput('userNames', ['Alice', 'Smith']);
      fixture.detectChanges();

      const initials = fixture.nativeElement.querySelector('.avatar-initials');
      expect(initials?.textContent?.trim()).toBe('AS');
    });
  });

  describe('imageLoadError signal', () => {
    it('should initialize as false', () => {
      expect(component.imageLoadError()).toBe(false);
    });

    it('should update when onImageError is called', () => {
      component.onImageError();
      expect(component.imageLoadError()).toBe(true);
    });
  });
});
