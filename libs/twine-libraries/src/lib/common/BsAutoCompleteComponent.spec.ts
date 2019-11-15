import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"

import { BsAutoCompleteComponent } from "./BsAutoCompleteComponent"
import { BsBaseItem } from "./BaseDropdown";

describe(BsAutoCompleteComponent.name, () => {
  let component: BsAutoCompleteComponent;
  let fixture: ComponentFixture<BsAutoCompleteComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsAutoCompleteComponent]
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
    fixture = TestBed.createComponent(BsAutoCompleteComponent);
    component = fixture.componentInstance;
    component.id = "bscb";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.selectedItem).toBeUndefined();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`${component.id}Button`, `${component.id}Sel`, `${component.id}List`]);
  });
});