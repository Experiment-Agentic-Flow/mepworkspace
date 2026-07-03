import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../../test-helper';
import { BsBaseItem } from '../../bs-dropdown/base-dropdown/bs-base-item';
import { KeyboardEventKey } from '../../common/keyboard';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { BsCheckBoxComboBoxComponent } from './bs-checkbox-combobox.component';

describe('BsCheckBoxComboBoxComponent', () => {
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
    jest.resetAllMocks();
    fixture = TestBed.createComponent(BsCheckBoxComboBoxComponent);
    component = fixture.componentInstance;
    component.id = 'bscbcb';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should initialize with default state when created', () => {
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
    it('should update selected text and remove item when already-checked key is clicked again', () => {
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

      const checkBoxChangedSpy = jest.spyOn(component.checkBoxChanged, 'emit');

      component.checkedItemIds = ['key'];
      component.checkBoxClicked('key');
      expect(component.checkedItemIds).toEqual([]);
      expect(checkBoxChangedSpy).toHaveBeenCalledWith('key');

      component.checkedItemIds = [];
      component.checkBoxClicked(component.items[1].key);
      fixture.detectChanges();

      expect(component.checkedItemIds).toContain(component.items[1].key);
      expect(checkBoxChangedSpy).toHaveBeenLastCalledWith(component.items[1].key);

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Sel`);
      expect(elem).toBeDefined();
      expect(elem.textContent).toBe('Name2');
    });

    it('should handle select all logic correctly when select all option is clicked', () => {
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

      const allOptionChangedSpy = jest.spyOn(component.allOptionCheckBoxChanged, 'emit');

      component.checkedItemIds = ['1'];
      component.checkBoxClicked('1');
      expect(component.checkedItemIds.length).toBe(0);
      expect(component.isSelectAllOptionSelected).toBe(false);
      expect(allOptionChangedSpy).toHaveBeenLastCalledWith({ newValue: [], allSelected: false });

      component.checkedItemIds = ['456'];
      component.checkBoxClicked('456');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toBe(0);
      expect(component.isSelectAllOptionSelected).toBe(false);
      expect(allOptionChangedSpy).toHaveBeenLastCalledWith({ newValue: [], allSelected: false });

      component.checkedItemIds = ['1'];
      component.checkBoxClicked('456');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(component.itemsSource.length);
      expect(component.isSelectAllOptionSelected).toBe(true);
      expect(allOptionChangedSpy).toHaveBeenLastCalledWith(expect.objectContaining({ allSelected: true }));
      expect(elem.textContent).toBe('All');

      component.checkedItemIds = ['1', '2'];
      component.checkBoxClicked('3');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(component.itemsSource.length);
      expect(component.isSelectAllOptionSelected).toBe(true);
      expect(allOptionChangedSpy).toHaveBeenLastCalledWith(expect.objectContaining({ allSelected: true }));
      expect(elem.textContent).toBe('All');

      component.checkedItemIds = ['456'];
      component.checkBoxClicked('2');
      fixture.detectChanges();
      expect(component.checkedItemIds.length).toEqual(0);
      expect(component.isSelectAllOptionSelected).toBe(false);
      expect(allOptionChangedSpy).toHaveBeenLastCalledWith({ newValue: [], allSelected: false });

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
    it('should disable the button when disabled input is true', () => {
      component.disabled = true;
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const buttonId = component.id;//`${component.id}Button`;
      const button = helper.getById<HTMLButtonElement>(buttonId);
      expect(button.disabled).toBeTruthy();
    });
  });

  describe('okClicked', () => {
    it('should not throw when buttonClicked is undefined and ok or cancel is clicked', () => {
      component.buttonClicked = undefined;
      expect(() => component.okClicked()).not.toThrow();

      component.buttonClicked = undefined;
      expect(() => component.cancelClicked()).not.toThrow();
    });

    it('should emit true when okClicked is called with buttonClicked defined', () => {
      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.okClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(true);
    });

    it('should emit false when cancelClicked is called with buttonClicked defined', () => {
      component.buttonClicked = new EventEmitter();
      jest.spyOn(component.buttonClicked, 'emit');
      component.cancelClicked();
      expect(component.buttonClicked.emit).toHaveBeenCalledWith(false);
    });

    it('should return true for okButtonEnabled and cancelButtonEnabled', () => {
      expect(component.okButtonEnabled).toBeTruthy();
      expect(component.cancelButtonEnabled).toBeTruthy();
    });
  });

  describe('getBorderBottom', () => {
    it('should return cssBorderBottom value when getBorderBottom is called', () => {
      component.cssBorderBottom = 'white';
      expect(component.getBorderBottom).toBe('white');
    });
  });

  describe('onFocusOut', () => {
    it('should emit focusOut and clear focused when called without error', () => {
      component.focusOut = new EventEmitter();
      component.isError = false;
      jest.spyOn(component.focusOut, 'emit');
      component.onFocusOut();
      expect(component.focusOut.emit).toHaveBeenCalled();
      expect(component.focused).toBe(false);
    });

    it('should set focused to true and not emit when called with error', () => {
      component.focusOut = new EventEmitter();
      jest.spyOn(component.focusOut, 'emit');
      component.id = '12';
      component.isError = true;
      component.focused = false;
      component.onFocusOut();
      expect(component.focused).toBe(true);
      expect(component.focusOut.emit).not.toHaveBeenCalled();
    });
  });

  describe('borderBottom', () => {
    it('should return correct border style when error or focused state changes', () => {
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
    it('should clear error state when onClick is called', () => {
      component.isError = true;
      component.onClick();
      fixture.detectChanges();
      expect(component.isError).toBeFalsy();
    });
  });

  describe('onKeyDown', () => {
    it('should toggle checkbox item and stop propagation when space key is pressed', () => {
      const item = new BsBaseItem('name');
      item.text = 'name';
      item.key = '1';
      const keyboardEvent = {
        key: KeyboardEventKey.ArrowLeft,
        preventDefault: () => {},
        stopPropagation: () => {}
      } as KeyboardEvent;
      const noOpSpy = jest.spyOn(keyboardEvent, 'stopPropagation');
      component.onKeyDown(keyboardEvent, item);
      expect(noOpSpy).not.toHaveBeenCalled();

      component.checkedItemIds = [];
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDown(event, item);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(component.checkedItemIds).toContain('1');
    });

    it('should toggle checkbox item and stop propagation when enter key is pressed', () => {
      const item = new BsBaseItem('name');
      item.text = 'name';
      item.key = '2';

      component.checkedItemIds = [];
      const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDown(event, item);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(component.checkedItemIds).toContain('2');
    });
  });

  describe('ngOnChanges', () => {
    it('should populate items when itemsSource changes', () => {
      component.items = [];
      component.ngOnChanges({});
      expect(component.items.length).toEqual(0);

      component.itemsSource = [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }]
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2' }, { id: 3, name: 'Name3' }] }
      });
      expect(component.items.length).toEqual(3);
      expect(component.items[0].text).toEqual('Name1');
      expect(component.items[1].text).toEqual('Name2');
      expect(component.items[2].text).toEqual('Name3');
      expect(component.items[0].key).toEqual(1);
      expect(component.items[1].key).toEqual(2);
      expect(component.items[2].key).toEqual(3);
    });

    it('should prepend selectAllItem to items when selectAllItem is set and itemsSource changes to non-empty', () => {
      // Arrange
      component.selectAllItem = { id: 'all', name: 'All Items' };
      component.itemsSource = [{ id: '1', name: 'Name1' }, { id: '2', name: 'Name2' }];

      // Act
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: component.itemsSource }
      });

      // Assert
      expect(component.items.length).toBe(3);
      expect(component.items[0].text).toBe('All Items');
      expect(component.items[0].key).toBe('all');
      expect(component.itemsSource[0]).toBe(component.selectAllItem);
    });

    it('should not duplicate selectAllItem when it is already present in itemsSource', () => {
      // Arrange
      const selectAll = { id: 'all', name: 'All Items' };
      component.selectAllItem = selectAll;
      component.itemsSource = [selectAll, { id: '1', name: 'Name1' }];

      // Act
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: component.itemsSource }
      });

      // Assert
      expect(component.items.length).toBe(2);
      expect(component.itemsSource.filter(i => i.id === 'all').length).toBe(1);
    });

    it('should not add selectAllItem to items when itemsSource is empty', () => {
      // Arrange
      component.selectAllItem = { id: 'all', name: 'All Items' };
      component.itemsSource = [];

      // Act
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: component.itemsSource }
      });

      // Assert
      expect(component.items.length).toBe(0);
      expect(component.itemsSource.length).toBe(0);
    });

    it('should re-add selectAllItem when itemsSource is replaced with a new array without it', () => {
      // Arrange
      const selectAll = { id: 'all', name: 'All Items' };
      component.selectAllItem = selectAll;
      component.itemsSource = [selectAll, { id: '1', name: 'Base Rate 1' }];
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: component.itemsSource }
      });
      expect(component.items.length).toBe(2);

      // Act -
      const updatedItems = [{ id: '1', name: 'Base Rate 1' }];
      component.itemsSource = updatedItems;
      component.ngOnChanges({
        itemsSource: <any>{ currentValue: updatedItems }
      });

      // Assert
      expect(component.items.length).toBe(2);
      expect(component.items[0].text).toBe('All Items');
      expect(component.items[0].key).toBe('all');
      expect(component.itemsSource[0]).toBe(selectAll);
    });
  });

  describe('setBorderBottom', () => {
    it('should update cssBorderBottom based on focused state and existing value when setBorderBottom is called', () => {
      expect(component.borderBottom).toEqual('none');

      component.focused = false;
      component.cssBorderBottom = undefined;
      component.setBorderBottom();
      expect(component.cssBorderBottom).toEqual('none');

      component.cssBorderBottom = '10px';
      component.setBorderBottom();
      expect(component.cssBorderBottom).toEqual('1px solid #EAEAEF');
    });
  });

  describe('onInputKeyDown', () => {
    it('should stop propagation when escape key is pressed', ()=>{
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
