import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { BsBaseItem } from "./BaseDropdown";
import { BsCheckBoxComboBoxComponent } from "./BsCheckBoxComboBoxComponent"
import { CustomCheckBoxComponent } from "./checkbox/CustomCheckBoxComponent"
import { Key } from '@grapecity/wijmo';
import { EventEmitter } from "@angular/core";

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
    component.checkBoxClicked(undefined);
    fixture.detectChanges();

    component.itemsSource = [{ id: 1, name: "Name1" }, { id: 2, name: "Name2" }, { id: 3, name: "Name3" }];
    component.checkedItemIds = [];

    // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
    if (!component.items) {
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

  it('verify event emitters and get boolean properties', () => {
    component.cssBorderBottom = 'white';
    component.getBorderBottom;

    component.onClosed = undefined;
    component.okClicked();
    fixture.detectChanges();

    component.onClosed = undefined;
    component.cancelClicked();
    fixture.detectChanges();

    component.onClosed = new EventEmitter();
    spyOn(component.onClosed, 'emit')
    component.okClicked();
    expect(component.onClosed.emit).toHaveBeenCalledWith(true);
    fixture.detectChanges();

    component.onClosed = new EventEmitter();
    spyOn(component.onClosed, 'emit')
    component.cancelClicked();
    expect(component.onClosed.emit).toHaveBeenCalledWith(false);

    component.okButtonEnabled;
    expect(component.okButtonEnabled).toBeTruthy();

    component.cancelButtonEnabled;
    expect(component.cancelButtonEnabled).toBeTruthy();
  });

  it('should be focus out', () => {
    component.focusout = new EventEmitter();
    component.isError = false;
    spyOn(component.focusout, 'emit');
    component.onFocusOut();
    expect(component.focusout.emit).toHaveBeenCalled();
    fixture.detectChanges();

    component.id = "12"
    const helper = new TestHelper(fixture.debugElement);
    let elem = helper.getById(`${component.id}`);
    component.isError = true;
    component.focused = false;
    component.onFocusOut();
    expect(elem).toBeDefined();
  })
  it('should get correct border bottom', () => {
    component.isError = true
    component.borderBottom;
    expect(component.hasError).toBeTruthy()
    expect(component.borderBottom).toBe("2px solid #E72B2D");

    component.isError = false
    component.focused = true;
    component.borderBottom;
    expect(component.borderBottom).toBe("2px solid #009AD9");
  });

  it('verify isError to be false with onClick', () => {
    component.isError = true;
    component.onClick();
    fixture.detectChanges();
    expect(component.isError).toBeFalsy();
  });

  it("should select checkbox with keyboard actions", () => {
    let item = new BsBaseItem("name");
    item.text = "name";
    item.key = "1";
    let keyboardEvent = { keyCode: Key.Left, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyDown(keyboardEvent, item);
    fixture.detectChanges();

    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, "stopPropagation")
    component.onKeyDown(event, item);
    expect(event.stopPropagation).toHaveBeenCalled();
  });
});
