import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { SecondaryButtonComponent } from "./secondary-button.component"

describe(SecondaryButtonComponent.name, () => {
  let component: SecondaryButtonComponent;
  let fixture: ComponentFixture<SecondaryButtonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [SecondaryButtonComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SecondaryButtonComponent);
    component = fixture.componentInstance;
    component.id = "sb";
    fixture.detectChanges();
  });

  it('should create with default text', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Button`]);
  });
});
