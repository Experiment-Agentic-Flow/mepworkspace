import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"

import { HeaderComponent } from "./HeaderComponent";
import { IconButtonComponent } from "./buttons/IconButtonComponent";
import { UserAvatarComponent } from "./UserAvatarComponent";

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
