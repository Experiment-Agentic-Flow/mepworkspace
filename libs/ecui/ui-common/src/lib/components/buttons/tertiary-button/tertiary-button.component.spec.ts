import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { TertiaryButtonComponent } from "./tertiary-button.component"

describe(TertiaryButtonComponent.name, () => {
  let component: TertiaryButtonComponent;
  let fixture: ComponentFixture<TertiaryButtonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [TertiaryButtonComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TertiaryButtonComponent);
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
