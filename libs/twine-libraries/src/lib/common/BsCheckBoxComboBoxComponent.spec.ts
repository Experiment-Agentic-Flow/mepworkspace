import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { BsBaseItem } from "./BaseDropdown";
import { BsCheckBoxComboBoxComponent } from "./BsCheckBoxComboBoxComponent"
import { CustomCheckBoxComponent } from "./checkbox/CustomCheckBoxComponent"

describe(BsCheckBoxComboBoxComponent.name, () => {
  let component: BsCheckBoxComboBoxComponent;
  let fixture: ComponentFixture<BsCheckBoxComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsCheckBoxComboBoxComponent, CustomCheckBoxComponent]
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
    fixture = TestBed.createComponent(BsCheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "bscbcb";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.checkedItemIds).toBeUndefined();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`${component.id}Button`, `${component.id}Sel`, `${component.id}List`]);

    // And not these
    helper.cantHaveIds([`${component.id}Ok`, `${component.id}Cancel`]);
  });

  it('should work with items', () => {
    component.itemsSource = [{id:1, name:"Name1"}, {id:2, name:"Name2"}, {id:3, name:"Name3"}];
    component.checkedItemIds = [];

    // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
    if (!component.items){
      component.items = BsBaseItem.sourceToItems(component.itemsSource, (text: string) => new BsBaseItem(text), component.textPath, component.keyPath);
    }
    // Checkboxes are covered by CustomCheckBoxComponent's

    component.checkBoxClicked(component.items[1].key);
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    let elem = helper.getById(`${component.id}Sel`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe("Name2");
  });

  it('can be disabled', () => {
    component.disabled = true;
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const button = helper.getById<HTMLButtonElement>(`${component.id}Button`);
    expect(button.disabled).toBeTruthy();
  });
});
