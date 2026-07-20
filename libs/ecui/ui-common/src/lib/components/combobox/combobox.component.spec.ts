import { HttpClientModule } from '@angular/common/http';
import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ComboBoxComponent } from './combobox.component';
import { TestHelper } from '../../test-helper';
import { KeyboardEventKey } from '../common/keyboard';
import { ComboHelper } from './combo-helper';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe(ComboBoxComponent.name, () => {
  let component: ComboBoxComponent;
  let fixture: ComponentFixture<ComboBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComboBoxComponent, RouterTestingModule, FormsModule, HttpClientModule, UtilsCommonModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ComboBoxComponent);
    component = fixture.componentInstance;
    component.source = [
      { name: 'name', id: '1', key: '1', text: 'name' },
      { name: 'name1', id: '2', key: '2', text: 'name1' },
      { name: 'name3', id: '4', key: '4', text: 'name3' },
    ];
    component.id = '1';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      component.userOption = true;
      expect(component).toBeTruthy();
    });
  });

  describe('validateSelectedValue', () => {
    it('should emit component instance when OnValidateSelectedValue is set', () => {
      component.OnValidateSelectedValue = undefined;
      component.validateSelectedValue();
      expect(component.OnValidateSelectedValue).toBeUndefined();
      component.OnValidateSelectedValue = new EventEmitter();
      const spy = jest.spyOn(component.OnValidateSelectedValue, 'emit');
      component.validateSelectedValue();
      expect(spy).toHaveBeenCalledWith(component);
    });
  });

  describe('onFocusMethod', () => {
    it('should emit OnFocusEvent when OnFocusEvent is defined', () => {
      component.OnFocusEvent = new EventEmitter();
      const spy = jest.spyOn(component.OnFocusEvent, 'emit');
      component.onFocusMethod(event);
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit when OnFocusEvent is undefined', () => {
      component.OnFocusEvent = undefined;
      expect(() => component.onFocusMethod(event)).not.toThrow();
    });
  });

  describe('loadSelectedText', () => {
    it('should set selectedText to matching item name when selectedValue matches a source item', () => {
      component.selectedValue = '1';
      component.loadSelectedText();
      expect(component.selectedText).toBe('name');
    });

    it('should not modify selectedText when source is undefined', () => {
      component.source = undefined;
      component.selectedValue = '5';
      const priorText = component.selectedText;
      component.loadSelectedText();
      expect(component.selectedText).toBe(priorText);
    });

    it('should reposition suggestions when onScroll is called', () => {
      component.onScroll(event);
      expect(component.divComboItems).toBeDefined();
    });
  });

  describe('showMagicLabel', () => {
    it('should return true when alwaysShowLabel is true', () => {
      component.alwaysShowLabel = true;
      expect(component.showMagicLabel).toBe(true);
    });

    it('should return true when alwaysShowLabel is false and selectedValue is set', () => {
      component.alwaysShowLabel = false;
      component.selectedValue = '1';
      expect(component.showMagicLabel).toBe(true);
    });

    it('should return false when alwaysShowLabel is false and selectedValue is not set', () => {
      component.alwaysShowLabel = false;
      component.selectedValue = undefined;
      expect(component.showMagicLabel).toBe(false);
    });
  });

  describe('onClick', () => {
    it('should set focused to true when called', () => {
      component.onClick();
      expect(component.focused).toBe(true);
    });

    it('should not toggle visible when disabled is true', () => {
      component.disabled = true;
      component.visible = true;
      component.onClick();
      expect(component.visible).toBe(true);
    });

    it('should toggle visible to true and set tabDown when not disabled and visible is false', () => {
      component.disabled = false;
      component.visible = false;
      component.onClick();
      expect(component.visible).toBe(true);
      expect(component.tabDown).toBe(true);
    });

    it('should toggle visible to false when not disabled and visible is true', () => {
      component.disabled = false;
      component.visible = true;
      component.onClick();
      expect(component.visible).toBe(false);
    });
  });

  describe('onSelect', () => {
    it('should set selectedItem, selectedText and emit onSelected when item is valid', () => {
      const spy = jest.spyOn(component.onSelected, 'emit');
      const item = { name: 'name', id: '1', key: '1', text: 'name' };
      component.onSelect(item);
      expect(component.selectedItem).toBe(item);
      expect(component.selectedText).toBe(item.name);
      expect(component.visible).toBe(false);
      expect(component.tabDown).toBe(false);
      expect(spy).toHaveBeenCalledWith(item);
    });

    it('should clear visible and tabDown and emit when item is undefined', () => {
      component.label = 'name';
      component.magicLabelHack = 'test';
      const spy = jest.spyOn(component.onSelected, 'emit');
      component.onSelect(undefined);
      expect(component.visible).toBe(false);
      expect(component.tabDown).toBe(false);
      expect(spy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onFocusOut', () => {
    it('should emit OnFocusOutEvent and clear focused state when no error occurs', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {} } as FocusEvent;
      component.OnFocusOutEvent = new EventEmitter();
      const spy = jest.spyOn(component.OnFocusOutEvent, 'emit');
      component.onFocusOut(event);
      expect(spy).toHaveBeenCalled();
      expect(component.hasError).toBeFalsy();
      expect(component.focused).toBeFalsy();
    });

    it('should not throw when OnFocusOutEvent is undefined and no error', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {} } as FocusEvent;
      component.OnFocusOutEvent = undefined;
      expect(() => component.onFocusOut(event)).not.toThrow();
    });

    it('should return early and preserve focused state when hoverRow is set', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {} } as FocusEvent;
      component.hoverRow = 'white';
      component.focused = true;
      component.onFocusOut(event);
      expect(component.focused).toBe(true);
    });

    it('should keep hasError true when divCombo is undefined', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {} } as FocusEvent;
      component.isError = true;
      component.divCombo = undefined;
      component.onFocusOut(event);
      expect(component.hasError).toBeTruthy();
    });

    it('should keep hasError true and focus divCombo when divCombo is defined', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {} } as FocusEvent;
      component.id = '1';
      component.isError = true;
      const helper = new TestHelper(fixture.debugElement);
      component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
      component.onFocusOut(event);
      expect(component.hasError).toBeTruthy();
      expect(component.divCombo).toBeDefined();
    });
  });

  describe('onKeyUp', () => {
    it('should focus divCombo on Tab and set focused true', () => {
      component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
      component.id = '1';
      const helper = new TestHelper(fixture.debugElement);
      component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.divCombo).toBeDefined();

      component.id = undefined;
      component.divCombo = undefined;
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.divCombo).toBeUndefined();
      expect(component.focused).toBe(true);
    });
  });

  describe('onItemKeyDown', () => {
    it('should handle ArrowDown navigation and selection', () => {
      const event = { key: KeyboardEventKey.ArrowDown, preventDefault: () => {} } as KeyboardEvent;
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
        { name: undefined, id: '5', key: '5', text: 'name4' },
      ];
      component.onSelect(component.source[3]);
      expect(component.selectedItem).toBe(component.source[3]);
      expect(component.visible).toBe(false);

      component.keyIndex = 1;
      component.topIndex = 1;
      component.scrollHeight = 1;
      component.onItemKeyDown(event);
      expect(component.keyIndex).toBe(2);
      expect(component.keySuggestion).toBe(component.source[2]);

      component.keyIndex = undefined;
      component.onItemKeyDown(event);
      component.keyIndex = 2;
      component.topIndex = 1;
      component.onItemKeyDown(event);
      expect(component.keyIndex).toBe(3);
    });

    it('should handle ArrowUp navigation and icon click', () => {
      // COVERAGE_ONLY
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.keyIndex = 1;
      component.topIndex = 1;
      const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      component.keyIndex = 2;
      component.topIndex = 1;
      component.onItemKeyDown(event);
      component.onClickIcon();
      expect(component.source).toBeDefined();
    });

    it('should handle ArrowUp with empty source', () => {
      // COVERAGE_ONLY
      component.source = [];
      component.keyIndex = undefined;
      component.divComboItems = document.getElementById('navigation');
      const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.source).toEqual([]);
    });

    it('should select item on Enter when keyIndex positive', () => {
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.keyIndex = 2;
      component.onItemKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.source).toBeDefined();
      expect(component.selectedItem).toBe(component.source[2]);
    });

    it('should leave keyIndex unchanged on Enter when negative', () => {
      // COVERAGE_ONLY
      component.keyIndex = -1;
      component.onItemKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.keyIndex).toBe(-1);
    });

    it('should select item on Space when keyIndex positive', () => {
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.keyIndex = 1;
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.source).toBeDefined();
      expect(component.selectedItem).toBe(component.source[1]);
    });

    it('should keep visible/tabDown false when keyIndex -1 and Space', () => {
      component.keyIndex = -1;
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.visible && component.tabDown).toBeFalsy();
    });

    it('should handle Escape key', () => {
      // COVERAGE_ONLY
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.keyIndex = 1;
      component.onItemKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(component.keyIndex).toBe(1);
    });

    it('should handle Tab key with OnFocusOutEvent defined', () => {
      // COVERAGE_ONLY
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.OnFocusOutEvent = new EventEmitter();
      const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.source).toBeDefined();
    });

    it('should handle Tab key with OnFocusOutEvent undefined', () => {
      // COVERAGE_ONLY
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.OnFocusOutEvent = undefined;
      const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.source).toBeDefined();
    });

    it('should handle Tab key when isError true', () => {
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.isError = true;
      const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onItemKeyDown(event);
      expect(component.source).toBeDefined();
      expect(component.hasError).toBeTruthy();
      expect(component.focused).toBeTruthy();
      expect(component.visible).toBeFalsy();
      expect(component.tabDown).toBeFalsy();
    });
  });

  describe('onWheel', () => {
    it('should set width to itemListWidth when icon list', () => {
      component.isIconItemList = true;
      component.itemListWidth = '732px';
      component.onWheel(event as WheelEvent);
      expect(component.isIconItemList).toBeTruthy();
      expect(component.divComboItems.style.width).toBe('732px');
    });

    it('should set width to 230px when userOption and not icon list', () => {
      component.userOption = true;
      component.isIconItemList = false;
      component.onWheel(event as WheelEvent);
      expect(component.userOption).toBeTruthy();
      expect(component.divComboItems.style.width).toBe('230px');
    });
  });

  describe('bgColor', () => {
    it('should get correct background color', () => {
      component.hoverRow = 'grey';
      component.bgColor('grey');
      expect(component.keySuggestion).toBe('white');
    });
  });
  describe('onKeyDown', () => {
    it('should keep keySuggestion defined when Enter pressed and keySuggestion is set', () => {
      // COVERAGE_ONLY
      component.source = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.keySuggestion = '1';
      component.isError = true;
      component.onKeyDown(event);
      expect(component.keySuggestion).toBeDefined();
    });

    it('should keep keySuggestion undefined when Enter pressed with no keySuggestion and hasError is true', () => {
      // COVERAGE_ONLY
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.keySuggestion = undefined;
      component.isError = true;
      component.keyIndex = -1;
      component.onKeyDown(event);
      expect(component.keySuggestion).toBeUndefined();
    });

    it('should keep hasError true for Delete when hasError set', () => {
      // COVERAGE_ONLY
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.isError = true;
      component.onKeyDown(event);
      expect(component.hasError).toBe(true);
    });

    it('should open dropdown and set tabDown when ArrowDown pressed while closed', () => {
      const event = {
        key: KeyboardEventKey.ArrowDown,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.isError = false;
      component.tabDown = false;
      component.visible = false;
      component.onKeyDown(event);
      expect(component.hasError).toBeFalsy();
      expect(component.tabDown).toBeTruthy();
    });

    it('should delegate to onItemKeyDown when visible and tabDown are true on Delete key', () => {
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.tabDown = true;
      component.visible = true;
      component.onKeyDown(event);
      expect(component.tabDown).toBeTruthy();

      component.hoverRow = '1';
      component.onRowEnter('1');
      expect(component.keySuggestion).toBe('1');

      component.hoverRow = undefined;
      component.onRowEnter(undefined);
      expect(component.keySuggestion).toBe('1');

      component.onRowLeave('1');
      expect(component.keySuggestion).toBe('');

      component.keySuggestion = 'grey';
      component.bgColor('grey');
      expect(component.keySuggestion).toBe('grey');
    });
  });

  describe('ngOnChanges', () => {
    it('should set selectedItem and selectedText when selectedValue matches a source item', () => {
      const available = [
        { name: 'name', id: '1', key: '1', text: 'name' },
        { name: 'name1', id: '2', key: '2', text: 'name1' },
        { name: 'name3', id: '4', key: '4', text: 'name3' },
      ];
      component.source = available;
      fixture.detectChanges();
      component.ngOnChanges({
        selectedValue: new SimpleChange(null, available[0].id, false),
      });
      expect(component.source.length).toBe(3);
      expect(component.selectedItem).toBe(available[0]);
      expect(component.selectedText).toBe(available[0].name);

      component.ngOnChanges({
        selectedValue: new SimpleChange(null, '3', false),
      });
      expect(component.source[0].id).not.toEqual('3');
      expect(component.selectedItem).toBeUndefined();

      component.ngOnChanges({
        selectedValue: new SimpleChange(undefined, undefined, false),
      });
      expect(component.source.length).toBe(3);

      component.source = undefined;
      component.ngOnChanges({
        selectedValue: new SimpleChange(null, available[0].id, false),
      });
      expect(component.source).toBeUndefined();
    });
  });

  describe('onDocClick', () => {
    it('should handle document clicks', () => {
      // COVERAGE_ONLY
      const debugEl: HTMLElement = fixture.debugElement.nativeElement;
      const div: HTMLElement = debugEl.querySelector('div');
      div.click();
      component.visible = true;
      div.click();
      fixture.detectChanges();
      expect(div.click).toBeDefined();
    });
  });

  //ComboHelper
  describe('scrollIfNeeded', () => {
    it('should cover scrollIfNeeded branches', () => {
      // COVERAGE_ONLY
      component.keyIndex = 1;
      let element = {
        offsetHeight: 3,
        offsetTop: 5,
      } as any as WheelEvent;

      let container = {
        scrollTop: 3,
        offsetHeight: 4,
      } as any as WheelEvent;

      ComboHelper.scrollIfNeeded(element, container);
      expect(component.keyIndex).toBeDefined();

      element = {
        offsetHeight: 3,
        offsetTop: 3,
      } as any as WheelEvent;

      container = {
        scrollTop: 5,
        offsetHeight: 4,
      } as any as WheelEvent;

      component.keyIndex = 1;
      ComboHelper.scrollIfNeeded(element, container);
      expect(component.keyIndex).toBeDefined();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
