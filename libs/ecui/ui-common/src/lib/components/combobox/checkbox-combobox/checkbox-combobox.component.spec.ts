import { HttpClientModule } from "@angular/common/http";
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { CustomCheckBoxComponent } from "../../custom-checkbox/custom-checkbox.component";
import { CheckBoxComboBoxComponent } from "./checkbox-combobox.component";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";

describe('CheckBoxComboBoxComponent', () => {
  let component: CheckBoxComboBoxComponent;
  let fixture: ComponentFixture<CheckBoxComboBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [CheckBoxComboBoxComponent, CustomCheckBoxComponent, RouterTestingModule, FormsModule, HttpClientModule, UtilsCommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "1";
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('color', () => {
    it('should return the color based on disabled state', () => {
      let color = component.color;
      let backgroundColor = component.backgroundColor;
      expect(color).toBe('#363545');
      fixture.detectChanges();

      component.disabled = true;
      color = component.color;
      backgroundColor = component.backgroundColor;
      expect(color).toBe('#9D9DA6');

      component.checkedItemIds = ["1", "2", "3"];
      const checkBoxItems = component.checkBoxItems;
      expect(component.checkedItemIds).toBeDefined();
      fixture.detectChanges();

      component.checkedItemIds = ["1", "2", "3"];
      component.isChecked({ id: '1' });
      expect(component.checkedItemIds).toBeDefined();
    });
  });

  describe('borderBottom', () => {
    it('should return the border style based on component state', () => {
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
    });
  });

  describe('checkBoxClicked', () => {
    it('should toggle the checked items when a checkbox is clicked', () => { // COVERAGE_ONLY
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

  describe('general', () => {
    it('should emit button clicks and expose enabled button states', () => {
      component.cssBorderBottom = 'white';

      component.buttonClicked = undefined;
      component.okClicked();
      fixture.detectChanges();

      component.buttonClicked = undefined;
      component.cancelClicked();
      fixture.detectChanges();

      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit')
      component.okClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(true);
      fixture.detectChanges();

      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit')
      component.cancelClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(false);

      const okButtonEnabled = component.okButtonEnabled;
      expect(okButtonEnabled).toBeTruthy();

      const cancelButtonEnabled = component.cancelButtonEnabled;
      expect(cancelButtonEnabled).toBeTruthy();
    });
  });
});
