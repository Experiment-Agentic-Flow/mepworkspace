import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { HeaderComponent } from "./header.component";
import { IconButtonComponent } from "../buttons/icon-button/icon-button.component";
import { UserAvatarComponent } from "../user-avatar/user-avatar.component";

describe(HeaderComponent.name, () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [HeaderComponent, IconButtonComponent, UserAvatarComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggleMenuIcon', () => {
    component.toggleMenuIcon();
    expect(component).toBeDefined();
  })
});
