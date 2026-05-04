import { HttpClientModule } from "@angular/common/http";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { UserAvatarComponent } from "./user-avatar.component";

describe(UserAvatarComponent.name, () => {
  let component: UserAvatarComponent;
  let fixture: ComponentFixture<UserAvatarComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [UserAvatarComponent, RouterTestingModule, FormsModule, HttpClientModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should keep avatar defined after initialization', () => { // COVERAGE_ONLY
      component.avatar = "a";
      UserAvatarComponent.constEmailMember;
      component.ngOnInit();
      expect(component.avatar).toBeDefined();
    });
  });

});
