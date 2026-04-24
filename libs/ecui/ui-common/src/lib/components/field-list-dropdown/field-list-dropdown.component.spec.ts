import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { FieldListDropdownComponent } from './field-list-dropdown.component';
import { FieldChooserFieldInfo } from '../field-list/field-list.model';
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
    it('On selecting an item', () => {
      let item: FieldChooserFieldInfo = new FieldChooserFieldInfo('code', 'Code');
      item.headerName = '';

      component.onSelectedFieldItem(item);
      expect(component.selectedItem).toEqual(item.displayName);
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

    it('on FocusOut', () => {
      component.onFocusOut({relatedTarget : document.createElement('div') as EventTarget} as FocusEvent);

      const element = document.getElementById(component.id + 'List');
      element.classList.add('show');
      component.onFocusOut(undefined);
      expect(component.focused).toBeFalsy();
    });
  });

  describe('onKeyUp', () => {
    it('should keep focused when Tab is pressed without dropdown id', () => { // COVERAGE_ONLY
      component.id = undefined
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.focused).toBeTruthy();
    });

    it('onKeyUp', () => {
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.focused).toBeTruthy();
      
      component.focused = false;
      component.onKeyUp(({ key: KeyboardEventKey.ArrowDown }) as KeyboardEvent);

      component.focused = true;
      const elem = document.getElementsByClassName('field-row');
      elem.item.bind([document.createElement('div')]);
      component.onKeyUp(({ key: KeyboardEventKey.ArrowUp }) as KeyboardEvent);
      expect(component.focused).toBeFalsy();
      expect(component.fieldContainer.fieldContainer.nativeElement).toBeDefined();

      component.focused = undefined;
      component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
      expect(component.focused).toBeFalsy();

      component.focused = false;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.focused).toBeFalsy();

      let element = document.getElementById(component.id + 'List');
      element.classList.add('show');
      component.focused = true;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      element = document.getElementById(component.id + 'List');
      element.classList.remove('show');
      component.focused = true;
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.focused).toBeTruthy();

      component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);
    });
  });

  describe('onSelectedFieldIds', () => {
    it('onSelectedFieldIds', () => {
      const key = 'code';
      component.disabledMembers = [...key];
      component.onSelectedFieldIds(key);

      expect(component.selectedItem).toEqual(key);
    });
  });

  describe('onSearchedCount', () => {
    it('onSearchedCount', () => {
      component.searchTextLogic.value = 'a';
      component.onSearchedCount(0);
      expect(component.searchTextLogic.hasError).toBeTruthy();
    });
  });

  describe('backgroundColor', () => {
    it('get styles', () => {
      component.inheritBackground = true;
      let color = component.backgroundColor;
      expect(color).toEqual('inherit');

      component.inheritBackground = false;
      component.disabled = true;
      color = component.backgroundColor;
      expect(color).toEqual('#F9F9FB');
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
