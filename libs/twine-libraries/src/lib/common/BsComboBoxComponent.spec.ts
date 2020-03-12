import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"

import { BsComboBoxComponent } from "./BsComboBoxComponent"
import { BsBaseItem } from "./BaseDropdown";
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";

describe(BsComboBoxComponent.name, () => {
  let component: BsComboBoxComponent;
  let fixture: ComponentFixture<BsComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsComboBoxComponent, TextInputErrorComponent, ErrorMessagesComponent]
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

  it('should work with items', () => {
    component.textPath = "name";
    component.keyPath = "id";
    component.itemsSource = [{id:1, name:"Name1"}, {id:2, name:"Name2"}, {id:3, name:"Name3"}];

    // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
    if (!component.items)
      component.items = BsBaseItem.sourceToItems(component.itemsSource, (text: string) => new BsBaseItem(text), component.textPath, component.keyPath);
    event = { preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent;
    component.itemClicked(component.items[1],event);
    fixture.detectChanges();

    expect(component.selectedItem).toBeDefined();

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
