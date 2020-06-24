import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "../../../test/TestHelper"
import { SecondaryButtonComponent } from "./SecondaryButtonComponent"

describe(SecondaryButtonComponent.name, () => {
  let component: SecondaryButtonComponent;
  let fixture: ComponentFixture<SecondaryButtonComponent>;

  beforeEach(async(() => {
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
    component.ngOnInit();
  });

  it('should create with default text', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    //expect(component.text).toBe("Cancel");

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Button`]);
  });
});
