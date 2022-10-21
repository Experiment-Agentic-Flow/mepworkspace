import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { HeaderComponent } from "./header.component";
import { IconButtonComponent } from "../buttons/icon-button/icon-button.component";
import { UserAvatarComponent } from "../user-avatar/user-avatar.component";
import { MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper";

describe(HeaderComponent.name, () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [HeaderComponent, IconButtonComponent, UserAvatarComponent]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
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
