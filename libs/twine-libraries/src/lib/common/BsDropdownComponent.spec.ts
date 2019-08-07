import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"

import { BsDropdownComponent } from "./BsDropdownComponent"

describe(BsDropdownComponent.name, () => {
  let component: BsDropdownComponent;
  let fixture: ComponentFixture<BsDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsDropdownComponent]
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
    fixture = TestBed.createComponent(BsDropdownComponent);
    component = fixture.componentInstance;
    component.id = "bsd";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`${component.id}Button`, `${component.id}List`, `${component.id}Svg`]);
  });

  it('should create with given text', () => {
    component.text = "BsDropdown";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    let elem = helper.getById(`${component.id}Text`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe(component.text);
  });

  it('should create with given char icon', () => {
    component.charIcon = "+";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    let elem = helper.getById(`${component.id}CharIcon`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe(component.charIcon);
  });
});
