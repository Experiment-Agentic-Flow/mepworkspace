import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { FieldListDropdownComponent } from './field-list-dropdown.component';
import { FieldChooserFieldInfo } from '../field-list/field-chooser-field-info';
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputComponent } from '../textinput/textinput.component';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';
import { FieldListComponent } from '../field-list/field-list.component';
import { FormsModule } from '@angular/forms';

describe(FieldListDropdownComponent.name, () => {
  let component: FieldListDropdownComponent;
  let fixture: ComponentFixture<FieldListDropdownComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FieldListDropdownComponent,
        TextInputErrorComponent,
        TextInputComponent,
        FieldListComponent,
        FormsModule
      ],
      providers: [
        provideRouter([]),
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(FieldListDropdownComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    component.displayCategories = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onSelectedFieldItem', () => {
    it('should set selectedItem to displayName and emit itemSelected when item is selected', () => {
      const item = new FieldChooserFieldInfo('code', 'Code');
      item.headerName = '';
      const nextSpy = jest.spyOn(component.itemSelected, 'next');

      component.onSelectedFieldItem(item);

      expect(component.selectedItem).toEqual(item.displayName);
      expect(component.selectedItem).toEqual('Code');
      expect(nextSpy).toHaveBeenCalledWith(item);
      expect(nextSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onFocusOut', () => {
    // TODO: Failing inconsistently in server
    xit('onFocusOut', () => {
      component.selectedItem = undefined;
      component.onFocusOut({} as FocusEvent);

      component.selectedItem = 'Code';
      component.onFocusOut({} as FocusEvent);
      expect(component.searchTextLogic.errorCode).toBeFalsy();

      component.id = '1';
      component.onFocusOut({} as FocusEvent);
      expect(component.focused).toBeTruthy();

      component.onFocusOut({} as FocusEvent);
    });

    it('should not change focused when relatedTarget is outside component and dropdown is not visible', () => {
      component.focused = true;
      const dropdownElement = document.getElementById(component.id + 'List');
      component.onFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);

      expect(component.focused).toBeTruthy();
      expect(dropdownElement.classList.contains('show')).toBeFalsy();
    });

    it('should set focused to false and remove show class when focusOut event is undefined', () => {
      const element = document.getElementById(component.id + 'List');
      element.classList.add('show');
      component.focused = true;
      component.onFocusOut(undefined);

      expect(component.focused).toBeFalsy();
      expect(element.classList.contains('show')).toBeFalsy();
    });
  });

  describe('onKeyUp', () => {
    it('should keep focused when Tab is pressed without dropdown id', () => { // COVERAGE_ONLY
      component.id = undefined;
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.focused).toBeTruthy();
    });

    it('should set focused to true when Tab key is pressed', () => {
      component.focused = false;
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.focused).toBeTruthy();
    });

    it('should set focused to false when ArrowDown is pressed and focused', () => {
      component.focused = true;
      component.onKeyUp(({ key: KeyboardEventKey.ArrowDown }) as KeyboardEvent);
      expect(component.focused).toBeFalsy();
      expect(component.fieldContainer.fieldContainer.nativeElement).toBeDefined();
    });

    it('should set focused to false and reference fieldContainer when ArrowUp is pressed and focused', () => {
      component.focused = true;
      component.onKeyUp(({ key: KeyboardEventKey.ArrowUp }) as KeyboardEvent);
      expect(component.focused).toBeFalsy();
      expect(component.fieldContainer.fieldContainer.nativeElement).toBeDefined();
    });

    it('should not affect focused when Delete key is pressed', () => {
      component.focused = undefined;
      component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
      expect(component.focused).toBeFalsy();
    });

    it('should not change focused when Enter is pressed and component is not focused', () => {
      component.focused = false;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.focused).toBeFalsy();
    });

    it('should add show class to dropdown when Enter is pressed, component is focused, and dropdown is not showing', () => {
      const element = document.getElementById(component.id + 'List');
      element.classList.remove('show');
      component.focused = true;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(element.classList.contains('show')).toBeTruthy();
    });

    it('should remove show class from dropdown when Enter is pressed, component is focused, and dropdown is showing', () => {
      const element = document.getElementById(component.id + 'List');
      element.classList.add('show');
      component.focused = true;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(element.classList.contains('show')).toBeFalsy();
    });

    it('should not throw when an unhandled key is pressed', () => {
      expect(() => component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent)).not.toThrow();
    });
  });

  describe('onSelectedFieldIds', () => {
    it('should set selectedItem when field ids are selected', () => {
      const key = 'code';
      component.disabledMembers = [...key];
      component.onSelectedFieldIds(key);

      expect(component.selectedItem).toEqual(key);
      expect(component.selectedItem).toEqual('code');
    });
  });

  describe('onSearchedCount', () => {
    it('should set hasError when search count is 0 and searchText has a value', () => {
      component.searchTextLogic.value = 'a';
      component.onSearchedCount(0);
      expect(component.searchTextLogic.hasError).toBeTruthy();
      expect(component.searchTextLogic.errorCode).toEqual('noMatchesFound');
    });

    it('should clear error when search count is greater than 0', () => {
      component.searchTextLogic.value = 'a';
      component.searchTextLogic.errorCode = 'noMatchesFound';
      component.onSearchedCount(5);
      expect(component.searchTextLogic.hasError).toBeFalsy();
      expect(component.searchTextLogic.errorCode).toEqual('');
    });
  });

  describe('backgroundColor', () => {
    it('should return inherit when inheritBackground is true', () => {
      component.inheritBackground = true;
      expect(component.backgroundColor).toEqual('inherit');
    });

    it('should return #F9F9FB when disabled is true and inheritBackground is false', () => {
      component.inheritBackground = false;
      component.disabled = true;
      expect(component.backgroundColor).toEqual('#F9F9FB');
    });

    it('should return white when neither inheritBackground nor disabled', () => {
      component.inheritBackground = false;
      component.disabled = false;
      expect(component.backgroundColor).toEqual('white');
    });
  });

  describe('onFocus', () => {
    it('should set focused when called', () => { // COVERAGE_ONLY
      component.disabledMembers = [''];
      component.onFocus();
      expect(component.focused).toBeTruthy();
    });
  });
});
