import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { CheckBoxComboBoxComponent } from "./checkbox-combobox.component";
import { EventEmitter } from "@angular/core";
import { CustomCheckBoxComponent } from "../../custom-checkbox/custom-checkbox.component";
import { MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper";

describe(CheckBoxComboBoxComponent.name, () => {
  let component: CheckBoxComboBoxComponent;
  let fixture: ComponentFixture<CheckBoxComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [CheckBoxComboBoxComponent, CustomCheckBoxComponent]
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
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "1";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('color', () => {
    let color = component.color;
    let backgroundColor = component.backgroundColor;
    expect(color).toBe('#363545')
    fixture.detectChanges();

    component.disabled = true;
    color = component.color;
    backgroundColor = component.backgroundColor;
    expect(color).toBe('#9D9DA6')

    component.checkedItemIds = ["1", "2", "3"];
    const checkBoxItems = component.checkBoxItems;
    expect(component.checkedItemIds).toBeDefined();
    fixture.detectChanges();

    component.checkedItemIds = ["1", "2", "3"];
    component.isChecked({ id: '1' });
    expect(component.checkedItemIds).toBeDefined();
  })

  it('borderBottom', () => {
    component.isCssNoBorder = false;
    let borderBottom = component.borderBottom;
    fixture.detectChanges();
    expect(borderBottom).toBe('1px solid #EAEAEF');

    component.isCssNoBorder = true;
    borderBottom = component.borderBottom;
    fixture.detectChanges();

    component.focused = true;
    borderBottom = component.borderBottom;
    expect(borderBottom).toBe('2px solid #009AD9');
    fixture.detectChanges();

    component.isError = true;
    borderBottom = component.borderBottom;
    expect(borderBottom).toBe('2px solid #E72B2D');
  })

  it('verify event emitters and get boolean properties', () => {
    component.cssBorderBottom = 'white';

    component.buttonClicked = undefined;
    component.okClicked();
    fixture.detectChanges();

    component.buttonClicked = undefined;
    component.cancelClicked();
    fixture.detectChanges();

    component.buttonClicked = new EventEmitter();
    spyOn(component.buttonClicked, 'emit')
    component.okClicked();
    expect(component.buttonClicked.emit).toHaveBeenCalledWith(true);
    fixture.detectChanges();

    component.buttonClicked = new EventEmitter();
    spyOn(component.buttonClicked, 'emit')
    component.cancelClicked();
    expect(component.buttonClicked.emit).toHaveBeenCalledWith(false);

    const okButtonEnabled = component.okButtonEnabled;
    expect(okButtonEnabled).toBeTruthy();

    const cancelButtonEnabled = component.cancelButtonEnabled;
    expect(cancelButtonEnabled).toBeTruthy();
  });

  it('should work with checkBoxClicked', () => {
    component.checkBoxClicked(undefined);
    fixture.detectChanges();

    component.source = [{ id: '1', name: "Name1", text: "Name1", key: '1' }, { id: '2', name: "Name2", text: "Name2", key: '2' }, { id: '3', name: "Name3", text: "Name3", key: '3' }];
    component.checkedItemIds = ['1', '2', '3'];
    component.onSelect(component.source[1]);
    component.checkBoxClicked({ id: '1' });
    expect(component.source).toBeDefined();
    expect(component.checkedItemIds).toBeDefined();
    fixture.detectChanges();

    component.source = [{ id: '1', name: "Name1", text: "Name1", key: '1' }, { id: '2', name: "Name2", text: "Name2", key: '2' }, { id: '3', name: "Name3", text: "Name3", key: '3' }];
    component.checkedItemIds = ['4', '5'];
    component.onSelect(component.source[1]);
    component.checkBoxClicked({ id: '-1' });
    fixture.detectChanges();
    expect(component.source).toBeDefined();
    expect(component.checkedItemIds).toBeDefined();
  });

});
