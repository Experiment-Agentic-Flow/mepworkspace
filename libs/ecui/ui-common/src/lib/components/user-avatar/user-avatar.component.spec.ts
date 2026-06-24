import { HttpClientModule } from "@angular/common/http";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { UserAvatarComponent } from "./user-avatar.component";

describe(UserAvatarComponent.name, () => {
  let component: UserAvatarComponent;
  let fixture: ComponentFixture<UserAvatarComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [UserAvatarComponent, RouterTestingModule, FormsModule, HttpClientModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('default input values', () => {
    it('should default width to 32px when no width input is provided', () => {
      expect(component.width).toBe('32px');
    });

    it('should default height to 32px when no height input is provided', () => {
      expect(component.height).toBe('32px');
    });
  });

  describe('usesEmailMember flag', () => {
    it('should keep avatar defined after initialization', () => { // COVERAGE_ONLY
      component.avatar = "a";
      UserAvatarComponent.constEmailMember;
      component.ngOnInit();
      expect(component.avatar).toBeDefined();
    });

    it('should set usesEmailMember to true when avatar contains EmailMember.png', () => {
      component.avatar = `path/to/${UserAvatarComponent.constEmailMember}`;
      component.ngOnInit();
      expect(component.usesEmailMember).toBe(true);
      expect(component.avatar).toBe(`path/to/${UserAvatarComponent.constEmailMember}`);
    });

    it('should set usesEmailMember to false when avatar does not contain EmailMember.png', () => {
      component.avatar = 'path/to/other-image.jpg';
      component.ngOnInit();
      expect(component.usesEmailMember).toBe(false);
      expect(component.avatar).toBe('path/to/other-image.jpg');
    });

    it('should set usesEmailMember to false when avatar is null', () => {
      component.avatar = null;
      component.ngOnInit();
      expect(component.usesEmailMember).toBe(false);
      expect(component.avatar).toBeNull();
    });
  });

  describe('template rendering', () => {
    it('should show first letter span when avatar does not use EmailMember', () => {
      component.avatar = 'other-image.jpg';
      component.firstLetter = 'J';
      component.ngOnInit();
      fixture.detectChanges();

      const span = fixture.debugElement.query(By.css('span.userProfileLetter'));
      const backgroundDiv = fixture.debugElement.query(By.css('.userProfileBackground'));
      expect(span).toBeTruthy();
      expect(span.nativeElement.textContent.trim()).toBe('J');
      expect(component.usesEmailMember).toBe(false);
      expect(backgroundDiv).toBeTruthy();
    });

    it('should hide first letter span when avatar uses EmailMember.png', () => {
      component.avatar = `url(${UserAvatarComponent.constEmailMember})`;
      component.firstLetter = 'J';
      component.ngOnInit();
      fixture.detectChanges();

      const span = fixture.debugElement.query(By.css('span.userProfileLetter'));
      const backgroundDiv = fixture.debugElement.query(By.css('.userProfileBackground'));
      expect(span).toBeNull();
      expect(component.usesEmailMember).toBe(true);
      expect(backgroundDiv).toBeTruthy();
    });

    it('should apply width and height bindings to the container element', () => {
      component.width = '48px';
      component.height = '64px';
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('.userProfileCircle'));
      expect(container).toBeTruthy();
      expect(container.styles['width']).toBe('48px');
      expect(container.styles['height']).toBe('64px');
    });
  });

});
