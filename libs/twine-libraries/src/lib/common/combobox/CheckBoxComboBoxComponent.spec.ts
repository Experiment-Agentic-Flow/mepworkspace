import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { CheckBoxComboBoxComponent } from "./CheckBoxComboBoxComponent";
import { CustomCheckBoxComponent } from "../checkbox/CustomCheckBoxComponent";
import { EventEmitter } from "@angular/core";

describe(CheckBoxComboBoxComponent.name, () => {
  let component: CheckBoxComboBoxComponent;
  let fixture: ComponentFixture<CheckBoxComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [CheckBoxComboBoxComponent, CustomCheckBoxComponent]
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
    component.color;
    component.backgroundColor;
    expect(component.color).toBe('#363545')
    fixture.detectChanges();

    component.disabled = true;
    component.color;
    component.backgroundColor;
    expect(component.color).toBe('#9D9DA6')

    component.checkedItemIds = ["1", "2", "3"];
    component.checkBoxItems;
    expect(component.checkedItemIds).toBeDefined();
    fixture.detectChanges();

    component.checkedItemIds = ["1", "2", "3"];
    component.isChecked({ id: '1' });
    expect(component.checkedItemIds).toBeDefined();
  })

  it('borderBottom', () => {
    component.isCssNoBorder = false;
    component.borderBottom;
    fixture.detectChanges();
    expect(component.borderBottom).toBe('1px solid #EAEAEF');

    component.isCssNoBorder = true;
    component.borderBottom;
    fixture.detectChanges();

    component.focused = true;
    component.borderBottom;
    expect(component.borderBottom).toBe('2px solid #009AD9');
    fixture.detectChanges();

    component.isError = true;
    component.borderBottom;
    expect(component.borderBottom).toBe('2px solid #E72B2D');
  })

  it('verify event emitters and get boolean properties', () => {
    component.cssBorderBottom = 'white';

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
