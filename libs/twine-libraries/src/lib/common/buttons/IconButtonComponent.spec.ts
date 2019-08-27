import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../test/TestHelper"
import { IconButtonComponent } from "./IconButtonComponent"

describe(IconButtonComponent.name, () => {
  let component: IconButtonComponent;
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [IconButtonComponent]
    })
    .overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IconButtonComponent);
    component = fixture.componentInstance;
    component.id = "ib";
    component.icon = "navigation:settings";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Button`, `${component.id}Svg`]);
  });

  it('can click', () => {
    expect(component.pressed).toBeFalsy();
    component.buttonClicked();
    fixture.detectChanges();
    expect(component.pressed).toBeTruthy();
  });
});
