import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material"
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"

import { BsComboBoxComponent } from "./BsComboBoxComponent"

describe(BsComboBoxComponent.name, () => {
  let component: BsComboBoxComponent;
  let fixture: ComponentFixture<BsComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsComboBoxComponent]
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
    fixture = TestBed.createComponent(BsComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "bsd";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`${component.id}Button`, `${component.id}List`]);
  });
});
