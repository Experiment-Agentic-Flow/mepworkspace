import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../../test-helper';
import { BsBaseItem } from '../../bs-dropdown/base-dropdown/base-dropdown';
import { KeyboardEventKey } from '../../common/keyboard';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { BsCheckBoxComboBoxComponent } from './bs-checkbox-combobox.component';

describe(BsCheckBoxComboBoxComponent.name, () => {
  let component: BsCheckBoxComboBoxComponent;
  let fixture: ComponentFixture<BsCheckBoxComboBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [BsCheckBoxComboBoxComponent, CustomCheckBoxComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsCheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = 'bscbcb';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.checkedItemIds).toBeUndefined();

      const helper = new TestHelper(fixture.debugElement);
      const buttonId = component.id;//`${component.id}Button`;
      // Must have these
      expect(helper.mustHaveIds([buttonId, `${component.id}Sel`, `${component.id}List`])).toEqual([]);

      // And not these
      expect(helper.cantHaveIds([`${component.id}Ok`, `${component.id}Cancel`])).toEqual([]);
    });
  });

  describe('checkBoxClicked', () => {
    it('should work with items', () => {
      component.selectAllItem = undefined;
      component.checkedItemIds = [];
      component.checkBoxClicked(undefined);
      fixture.detectChanges();

      component.itemsSource = [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }];
      component.checkedItemIds = [];

      // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
      if (!component.items) {
        component.items = BsBaseItem.sourceToItems(
          component.itemsSource,
          (text: string) => new BsBaseItem(text),
          component.textPath,
          component.keyPath
        );
      }
      // Checkboxes are covered by CustomCheckBoxComponent's

      component.checkedItemIds = ['key'];
      component.checkBoxClicked('key');

      component.checkedItemIds = [];
      component.checkBoxClicked(component.items[1].key);
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Sel`);
      expect(elem).toBeDefined();
      expect(elem.textContent).toBe('Name2');
    });

    it('should work with drodown items with select all option', () => {
      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Sel`);
      component.selectAllItem = {id: '456', name: 'All'};

      component.itemsSource = [component.selectAllItem, { id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }];
      component.checkedItemIds = [];

      // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
      if (!component.items) {
        component.items = BsBaseItem.sourceToItems(
          component.itemsSource,
          (text: string) => new BsBaseItem(text),
          component.textPath,
          component.keyPath
        );
      }
      // Checkboxes are covered by CustomCheckBoxComponent's

      component.checkedItemIds = ['1'];
      component.checkBoxClicked('1');
      expect(component.checkedItemIds.length).toBe(0);

      component.checkedItemIds = ['456'];
      component.checkBoxClicked('456');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toBe(0);

      component.checkedItemIds = ['1'];
      component.checkBoxClicked('456');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(component.itemsSource.length);
      expect(elem.textContent).toBe('All');

      component.checkedItemIds = ['1', '2'];
      component.checkBoxClicked('3');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(component.itemsSource.length);
      expect(elem.textContent).toBe('All');

      component.checkedItemIds = ['456'];
      component.checkBoxClicked('2');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(0);

      component.itemsSource = [];
      component.setIncludeSelectAllOption = {id:"All", name: 'All'};
      expect(component.selectAllItem).toBeDefined();
      expect(component.itemsSource.length).toBe(0);

      component.setIncludeSelectAllOption = {id:"All", name: 'All'};
      expect(component.selectAllItem).toEqual({id:"All", name: 'All'});
      expect(component.itemsSource.length).toBe(0);
    });
  });

  describe('disabled', () => {
    it('can be disabled', () => {
      component.disabled = true;
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const buttonId = component.id;//`${component.id}Button`;
      const button = helper.getById<HTMLButtonElement>(buttonId);
      expect(button.disabled).toBeTruthy();
    });
  });

  describe('okClicked', () => {
    it('verify event emitters and get boolean properties', () => {
      component.cssBorderBottom = 'white';
      const getBorderBottom = component.getBorderBottom;

      component.buttonClicked = undefined;
      component.okClicked();
      fixture.detectChanges();

      component.buttonClicked = undefined;
      component.cancelClicked();
      fixture.detectChanges();

      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.okClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(true);
      fixture.detectChanges();

      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.cancelClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(false);

      const okButtonEnabled = component.okButtonEnabled;
      expect(okButtonEnabled).toBeTruthy();

      const cancelButtonEnabled = component.cancelButtonEnabled;
      expect(cancelButtonEnabled).toBeTruthy();
    });
  });

  describe('onFocusOut', () => {
    it('should be focus out', () => {
      component.focusOut = new EventEmitter();
      component.isError = false;
      jest.spyOn(component.focusOut, 'emit');
      component.onFocusOut();
      expect(component.focusOut.emit).toHaveBeenCalled();
      fixture.detectChanges();

      component.id = '12';
      component.isError = true;
      component.focused = false;
      component.onFocusOut();

      document.createElement('div').id = component.id;
      fixture.detectChanges();
      component.onFocusOut();
      expect(document.getElementById(component.id)).toBeDefined();
    });
  });

  describe('borderBottom', () => {
    it('should get correct border bottom', () => {
      component.isError = true;
      let borderBottom = component.borderBottom;
      expect(component.hasError).toBeTruthy();
      expect(borderBottom).toBe('2px solid #E72B2D');
      expect(component.liveBorderBottom).toBe('2px solid #E72B2D');

      component.isError = false;
      component.focused = true;
      borderBottom = component.borderBottom;
      expect(borderBottom).toBe('2px solid #009AD9');
      expect(component.liveBorderBottom).toBe('2px solid #009AD9');

      component.isError = false;
      component.focused = false;
      borderBottom = component.borderBottom;
      expect(borderBottom).toBe('none');
      component.isCssNoBorder = false;
      expect(component.liveBorderBottom).toBe('1px solid #EAEAEF');

      component.isError = false;
      component.focused = false;
      component.isCssNoBorder = true;
      expect(component.liveBorderBottom).toBe('none');
    });
  });

  describe('onClick', () => {
    it('verify isError to be false with onClick', () => {
      component.isError = true;
      component.onClick();
      fixture.detectChanges();
      expect(component.isError).toBeFalsy();
    });
  });

  describe('onKeyDown', () => {
    it('should select checkbox with keyboard actions', () => {
      const item = new BsBaseItem('name');
      item.text = 'name';
      item.key = '1';
      const keyboardEvent = {
        key: KeyboardEventKey.ArrowLeft,
        preventDefault: () => {},
        stopPropagation: () => {}
      } as KeyboardEvent;
      component.onKeyDown(keyboardEvent, item);
      fixture.detectChanges();

      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDown(event, item);
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('On Changes', () => {
      component.items = [];
      component.ngOnChanges({});
      expect(component.items.length).toEqual(0);

      component.itemsSource = [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }]
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }] }
      });
      expect(component.items.length).toEqual(3);
    });
  });

  describe('setBorderBottom', () => {
    it('set Border Bottom', () => {
      expect(component.borderBottom).toEqual('none');

      component.focused = false;
      component.cssBorderBottom = undefined;
      component.setBorderBottom();

      component.cssBorderBottom = '10px';
      component.setBorderBottom();
      expect(component.cssBorderBottom).toEqual('1px solid #EAEAEF');
    });
  });

  describe('onInputKeyDown', () => {
    it('should close dropdown while pressing esc',()=>{
      const event = { key: KeyboardEventKey.Escape, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
      const spy = jest.spyOn(event, 'stopPropagation');
      component.onInputKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
