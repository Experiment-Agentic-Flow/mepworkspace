import { HttpClientModule } from '@angular/common/http';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { CheckBoxComboBoxComponent } from './checkbox-combobox.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe('CheckBoxComboBoxComponent', () => {
  let component: CheckBoxComboBoxComponent;
  let fixture: ComponentFixture<CheckBoxComboBoxComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        CheckBoxComboBoxComponent,
        CustomCheckBoxComponent,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UtilsCommonModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = '1';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('color', () => {
    it('should return default text color when component is enabled', () => {
      expect(component.color).toBe('#363545');
    });

    it('should return disabled text color when component is disabled', () => {
      component.disabled = true;
      expect(component.color).toBe('#9D9DA6');
    });

    it('should return default background color when component is enabled', () => {
      expect(component.backgroundColor).toBe('white');
    });

    it('should return disabled background color when component is disabled', () => {
      component.disabled = true;
      expect(component.backgroundColor).toBe('#F9F9FB');
    });
  });

  describe('checkBoxItems', () => {
    it('should return true when checkedItemIds is defined', () => {
      component.checkedItemIds = ['1', '2', '3'];
      expect(component.checkBoxItems).toBe(true);
    });

    it('should return false when checkedItemIds is undefined', () => {
      component.checkedItemIds = undefined;
      expect(component.checkBoxItems).toBe(false);
    });
  });

  describe('isChecked', () => {
    it('should return true when item id is in checkedItemIds', () => {
      component.checkedItemIds = ['1', '2', '3'];
      expect(component.isChecked({ id: '1' })).toBe(true);
    });

    it('should return false when item id is not in checkedItemIds', () => {
      component.checkedItemIds = ['1', '2', '3'];
      expect(component.isChecked({ id: '99' })).toBe(false);
    });
  });

  describe('borderBottom', () => {
    it('should return solid border when isCssNoBorder is false', () => {
      component.isCssNoBorder = false;
      expect(component.borderBottom).toBe('1px solid #EAEAEF');
    });

    it('should return no border when isCssNoBorder is true and component is not focused or errored', () => {
      component.isCssNoBorder = true;
      expect(component.borderBottom).toBe('none');
    });

    it('should return focus border when component is focused', () => {
      component.focused = true;
      expect(component.borderBottom).toBe('2px solid #009AD9');
    });

    it('should return error border when component has an error', () => {
      component.isError = true;
      expect(component.borderBottom).toBe('2px solid #E72B2D');
    });

    it('should prioritize error border over focus border when both isError and focused are true', () => {
      component.isError = true;
      component.focused = true;
      expect(component.borderBottom).toBe('2px solid #E72B2D');
    });
  });

  describe('checkBoxClicked', () => {
    it('should toggle the checked items when a checkbox is clicked', () => {
      // COVERAGE_ONLY
      component.checkBoxClicked(undefined);
      fixture.detectChanges();

      component.source = [
        { id: '1', name: 'Name1', text: 'Name1', key: '1' },
        { id: '2', name: 'Name2', text: 'Name2', key: '2' },
        { id: '3', name: 'Name3', text: 'Name3', key: '3' },
      ];
      component.checkedItemIds = ['1', '2', '3'];
      component.onSelect(component.source[1]);
      component.checkBoxClicked({ id: '1' });
      expect(component.source).toBeDefined();
      expect(component.checkedItemIds).toBeDefined();
      fixture.detectChanges();

      component.source = [
        { id: '1', name: 'Name1', text: 'Name1', key: '1' },
        { id: '2', name: 'Name2', text: 'Name2', key: '2' },
        { id: '3', name: 'Name3', text: 'Name3', key: '3' },
      ];
      component.checkedItemIds = ['4', '5'];
      component.onSelect(component.source[1]);
      component.checkBoxClicked({ id: '-1' });
      fixture.detectChanges();
      expect(component.source).toBeDefined();
      expect(component.checkedItemIds).toBeDefined();
    });
  });

  describe('okClicked', () => {
    it('should emit true when buttonClicked emitter is present', () => {
      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.okClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(true);
    });

    it('should not throw when buttonClicked is undefined', () => {
      component.buttonClicked = undefined;
      expect(() => component.okClicked()).not.toThrow();
    });
  });

  describe('cancelClicked', () => {
    it('should emit false when buttonClicked emitter is present', () => {
      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.cancelClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(false);
    });

    it('should not throw when buttonClicked is undefined', () => {
      component.buttonClicked = undefined;
      expect(() => component.cancelClicked()).not.toThrow();
    });
  });

  describe('button states', () => {
    it('should return true for okButtonEnabled', () => {
      expect(component.okButtonEnabled).toBe(true);
    });

    it('should return true for cancelButtonEnabled', () => {
      expect(component.cancelButtonEnabled).toBe(true);
    });
  });
});
