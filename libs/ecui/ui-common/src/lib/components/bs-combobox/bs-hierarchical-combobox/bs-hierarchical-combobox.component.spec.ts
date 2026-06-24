import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from '../../../test-helper';
import { KeyboardEventKey } from '../../common/keyboard';

import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { InputLabelComponent } from '../../input-label/input-label.component';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';
import { BsHierarchicalComboBoxComponent } from './bs-hierarchical-combobox.component';
import { BsBaseItem } from '../../bs-dropdown/base-dropdown/bs-base-item';
import { HierarchicalItem } from '../../bs-dropdown/base-dropdown/hierarchical-item';
import { TextInputLogic } from '../../textinput/logic/text-input-logic';

describe(BsHierarchicalComboBoxComponent.name, () => {
  let component: BsHierarchicalComboBoxComponent;
  let fixture: ComponentFixture<BsHierarchicalComboBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        BsHierarchicalComboBoxComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        TextInputComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        FormsModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(BsHierarchicalComboBoxComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.selectedItem).toBeUndefined();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`searchTextInput`, `${component.id}List`])).toEqual([]);
    });
  });

  describe('itemClicked', () => {
    it('should set selectedItem when a matching item is clicked', () => {
      component.textPath = 'name';
      component.keyPath = 'id';
      component.itemsSource = [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2', key: '2' }, { id: 3, name: 'Name3' }];

      // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
      if (!component.items) {
        component.items = BsBaseItem.sourceToItems(
          component.itemsSource,
          (text: string) => new BsBaseItem(text),
          component.textPath,
          component.keyPath
        );
      }
      const clickEvent = { preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent;
      component.itemClicked(component.items[1], clickEvent);
      fixture.detectChanges();

      expect(component.selectedItem).toBeDefined();
      expect(component.selectedItem.text).toBe('Name2');
      expect(component.selectedItem.key).toBe(2);
      expect(component.childSelectedItem).toBeUndefined();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Sel`);
      expect(elem).toBeDefined();
    });

    it('should update selectedItem and childSelectedItem when hierarchical child item is clicked', () => {
      const textPath = 'name';
      const keyPath = 'id';
      const source = [
        { name: 'name', id: '1', key: '1', text: 'name', textPath, keyPath },
        { name: 'name1', id: '2', key: '2', text: 'name1', textPath, keyPath },
        { name: 'name3', id: '4', key: '4', text: 'name3', textPath, keyPath }
      ];
      const items = HierarchicalItem.sourceToHierachichalItems(
        source,
        text => new HierarchicalItem(text),
        textPath,
        keyPath
      );
      const event = { stopPropagation: () => {} } as MouseEvent;
      component.onItem = new EventEmitter();
      component.isHierarchyAvailable = true;
      component.items = [
        {
          name: 'item1',
          id: '1',
          text: 'item1',
          key: '1',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        {
          name: 'item2',
          id: '2',
          text: 'item2',
          key: '2',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        { text: 'item3', key: '3' }
      ] as unknown as BsBaseItem[];

      component.itemClicked(items[0], event);
      fixture.detectChanges();
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('1');
      expect(component._childSelectedItem).toBeUndefined();

      component.itemClicked(items[1], event);
      expect(component._selectedItem.key).toBe('2');
      expect(component._childSelectedItem).toBeUndefined();

      component.onItem = undefined;
      component.itemClicked(items[2], event);
      expect(component._selectedItem).toBeDefined();
      expect(component._childSelectedItem).toBe(items[2]);
    });

    it('should not update selectedItem when clicked item has no text', () => {
      component.onItem = undefined;
      component.id = undefined;
      const textPath = 'name';
      const keyPath = 'id';
      const source = [
        { name: 'name', id: '1', key: '1', text: 'name', textPath, keyPath },
        { name: 'name1', id: '2', key: '2', text: 'name1', textPath, keyPath },
        { name: 'name3', id: '4', key: '4', text: 'name3', textPath, keyPath },
        { name: 'name', id: '1', key: '1', text: undefined, textPath, keyPath }
      ];
      const items = HierarchicalItem.sourceToHierachichalItems(
        source,
        text => new HierarchicalItem(text),
        textPath,
        keyPath
      );
      component.items = [
        { name: 'item1', id: '1', text: 'item1', key: '1', url: 'item1' },
        {
          name: 'item2',
          id: '2',
          text: 'item2',
          key: '2',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        { text: 'item3', key: '3' }
      ] as unknown as BsBaseItem[];
      const noEvent = {} as MouseEvent;
      component.itemClicked(items[3], noEvent);
      expect(component.items.length).toBe(3);
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('1');
    });
  });

  describe('selectedItem setter', () => {
    it('should set _selectedSourceItem and find matching item when selectedItem is set without keyPath', () => {
      component.items = [
        { key: '1', text: 'item1', name: 'item1', id: '1' },
        { key: '2', text: 'item2', name: 'item2', id: '2' },
      ] as unknown as BsBaseItem[];
      component.keyPath = undefined;
      component.selectedItem = '2';
      fixture.detectChanges();

      expect(component._selectedSourceItem).toBe('2');
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('2');
      expect(component._selectedItem.text).toBe('item2');
    });

    it('should set _selectedSourceItem and find matching item when selectedItem is set with keyPath', () => {
      component.items = [
        { key: '1', text: 'item1', name: 'item1', id: '1' },
        { key: '2', text: 'item2', name: 'item2', id: '2' },
      ] as unknown as BsBaseItem[];
      component.keyPath = 'id';
      component.selectedItem = { id: '1', name: 'item1' };
      fixture.detectChanges();

      expect(component._selectedSourceItem).toEqual({ id: '1', name: 'item1' });
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('1');
    });
  });

  describe('selectedValue', () => {
    it('should return correct borderBottom style when error code, focus state, or border flags change', () => {
      component._selectedValue = 'item2';
      expect(component.selectedValue).toBe('item2');

      component.isCssNoBorder = true;
      component.focused = false;
      component.dropDownErrorCode = undefined;
      expect(component.borderBottom).toBe('none');

      component.isCssNoBorder = false;
      component.focused = true;
      component.dropDownErrorCode = undefined;
      expect(component.borderBottom).toBe('2px solid #009AD9');

      component.focused = false;
      component.isCssNoBorder = false;
      component.dropDownErrorCode = undefined;
      expect(component.borderBottom).toBe('1px solid #EAEAEF');

      component.dropDownErrorCode = 'error';
      expect(component.borderBottom).toBe('2px solid #E72B2D');
    });

    it('should set _selectedValue and find the matching item when selectedValue is set', () => {
      component.items = [
        { key: '1', text: 'item1', name: 'item1' },
        { key: '2', text: 'item2', name: 'item2' },
      ] as unknown as BsBaseItem[];

      component.selectedValue = '1';
      fixture.detectChanges();
      expect(component._selectedValue).toBe('1');
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('1');

      component.selectedValue = '5';
      fixture.detectChanges();
      expect(component._selectedValue).toBe('5');
      expect(component._selectedItem).toBeUndefined();
    });

    it.skip('verifying else part for setting values to selectedItem and selectedvalue properities', () => { // COVERAGE_ONLY
      component.items = undefined;
      component.keyPath = undefined;
      component.selectedItem = undefined;
      fixture.detectChanges();
      expect(component._selectedSourceItem).toBe(undefined);

      component.selectedValue = undefined;
      fixture.detectChanges();
      expect(component._selectedValue).toBe(undefined);

      component.items = [
        {
          name: 'item1',
          id: '1',
          text: 'item1',
          key: '1',
          url: 'item1',
          childList: [{ name: 'item1child', id: '101', text: 'item1child', key: '1@item1' },{ name: 'item2child', id: '102', text: 'item2child', key: '2@item1' }] as unknown as BsBaseItem[]
        },
        { name: 'item2', id: '2', text: 'item2', key: '2', url: 'item1' , childList: { name: 'item2child', id: '102', text: 'item2child', key: '2@item1' }},
      ] as unknown as BsBaseItem[];
      component.selectedValue = '1@item1';
      fixture.detectChanges();
      expect(component._selectedValue).toBe('1@item1');
    });
  });

  describe('color', () => {
    it('should return correct color based on disabled state', () => {
      component.disabled = false;
      expect(component.color).toBe('#363545');

      component.disabled = true;
      expect(component.color).toBe('#9D9DA6');
    });
  });

  describe('rightIcon', () => {
    it('should return cancel when search text has 3 or more characters', () => {
      component.searchTextLogic = new TextInputLogic();
      component.searchTextLogic.value = 'abc';
      expect(component.rightIcon).toBe('cancel');

      component.searchTextLogic.value = 'longer text';
      expect(component.rightIcon).toBe('cancel');
    });

    it('should return empty string when search text is shorter than 3 characters', () => {
      component.searchTextLogic = new TextInputLogic();
      component.searchTextLogic.value = 'ab';
      expect(component.rightIcon).toBe('');

      component.searchTextLogic.value = '';
      expect(component.rightIcon).toBe('');
    });
  });

  describe('onFocusOut', () => {
    it('should clear error and set focused to false when focus leaves the component', () => {
      const event = new FocusEvent('focus');
      dispatchEvent(event);
      component.onFocusOut(event);
      expect(component.focused).toBeFalsy();

      component._selectedItem = { name: 'name', id: '1', key: '1', text: 'name' };
      expect(component.selectedItem).toBeDefined();
      component.onFocusOut(event);
      expect(component.dropDownErrorCode).toBeUndefined();
      expect(component.focused).toBeFalsy();

      component.id = '1';
      component.onFocusOut(event);
      expect(component.focused).toBeFalsy();
    });
  });

  describe('backgroundColor', () => {
    it('should return correct background color when inheritBackground or disabled flags change', () => {
      component.inheritBackground = true;
      expect(component.backgroundColor).toBe('inherit');

      component.inheritBackground = false;
      component.disabled = true;
      expect(component.backgroundColor).toBe('#F9F9FB');

      component.disabled = false;
      expect(component.backgroundColor).toBe('white');
    });
  });

  describe('onTabSelectItem', () => {
    it('should expand hierarchy when Space key is pressed and select item when clicked', () => {
      component.items = [
        { name: 'item1', id: '1', text: 'item1', key: '1', url: 'item1', childList:{ name: 'item2', id: '2', text: 'item2', key: '2', url: 'item1'} },
        { name: 'item2', id: '2', text: 'item2', key: '2', url: 'item1' },
        { text: 'item3', key: '3' }
      ] as unknown as BsBaseItem[];
      const event = { key: KeyboardEventKey.Space } as KeyboardEvent;
      component.onTabSelectItem(event, 1, component.items[0]);
      expect(component._selectedItem).toBeDefined();
      expect(component._selectedItem.key).toBe('1');

      const event1 = { key: KeyboardEventKey.End } as KeyboardEvent;
      component.onTabSelectItem(event1, 1, component.items[1]);
      expect(component.items.length).toBe(3);
      component.itemClicked(component.items[1], event);
      expect(component._selectedItem.key).toBe('2');
    });
  });

  describe('onKeyPress', () => {
    it('should not call preventDefault when a non-Space key is pressed', () => {
      const event = { key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const spy = jest.spyOn(event, 'preventDefault');
      component.onKeyPress(event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should call preventDefault and stopPropagation when Space key is pressed', () => {
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(event, 'stopPropagation');
      component.onKeyPress(event);
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });
  });

  describe('onKeyUp', () => {
    it('should set focused to true when ArrowDown, ArrowUp, or Tab key is pressed', () => {
      fixture.detectChanges();
      component.onKeyUp(({ key: KeyboardEventKey.ArrowDown }) as KeyboardEvent);
      fixture.detectChanges();
      expect(component.focused).toBeTruthy();

      component.onKeyUp(({ key: KeyboardEventKey.ArrowUp }) as KeyboardEvent);
      fixture.detectChanges();
      expect(component.focused).toBeTruthy();

      component.onKeyUp(({ key: KeyboardEventKey.Tab }) as KeyboardEvent);
      fixture.detectChanges();
      expect(component.focused).toBeTruthy();

      component.focused = undefined;
      const emitSpy = jest.spyOn(component.searchedTextChanged, 'emit');
      component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
      expect(component.focused).toBeUndefined();
      expect(emitSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('items initialization from source', () => {
    it('should populate items from itemsSource when not in hierarchy mode', () => {
      const textPath = 'name';
      const keyPath = 'id';
      const source = [
        { name: 'name', id: '1', key: '1', text: 'name', textPath, keyPath },
        { name: 'name1', id: '2', key: '2', text: 'name1', textPath, keyPath },
        { name: 'name3', id: '4', key: '4', text: 'name3', textPath, keyPath }
      ];
      const items = HierarchicalItem.sourceToHierachichalItems(
        source,
        text => new HierarchicalItem(text),
        textPath,
        keyPath
      );

      component.isHierarchyAvailable = false;
      component.items = [
        {
          name: 'item1',
          id: '1',
          text: 'item1',
          key: '1',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        {
          name: 'item2',
          id: '2',
          text: 'item2',
          key: '2',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        { text: 'item3', key: '3' }
      ] as unknown as BsBaseItem[];

      component.itemsSource = component.items;

      component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
      expect(component.itemsSource.length).toBe(3);
      expect(component.items.length).toBe(3);
    });

    it.skip('more functions covered from ngOnChanges', () => { // COVERAGE_ONLY
      const items = [];
      component._selectedSourceItem = '1';
      component.isHierarchyAvailable = false;
      component.ngOnChanges({ items: <any>{ currentValue: items } });
      fixture.detectChanges();

      component._selectedSourceItem = undefined;
      component._selectedValue = '1';
      component.isHierarchyAvailable = false;
      component.ngOnChanges({ items: <any>{ currentValue: items } });
      fixture.detectChanges();

      component.items = [
        {
          name: 'item1',
          id: '1',
          text: 'item1',
          key: '1',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        {
          name: 'item2',
          id: '2',
          text: 'item2',
          key: '2',
          url: 'item1',
          isHierarchyAvailable: true,
          HierarchicalItem: items,
          childList: items
        },
        { text: 'item3', key: '3' }
      ] as unknown as BsBaseItem[];
      component.isHierarchyAvailable = true;
      component.itemsSource = component.items;
      component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
      fixture.detectChanges();
      expect(component.itemsSource.length).toBe(3);
    });
  });

  describe('onFocus', () => {
    it('should set focused to true and emit focus event when onFocus is called', () => {
      const spy = jest.spyOn(component.focus, 'emit');
      component.onFocus();
      expect(spy).toHaveBeenCalled();
      expect(component.focused).toBeTruthy();
    });
  });

  describe('onRightIconClick', () => {
    it('should emit searchRightIconClicked when right icon is clicked', () => {
      const spy = jest.spyOn(component.searchRightIconClicked, 'emit');
      component.onRightIconClick();

      expect(spy).toHaveBeenCalledWith(null);
    });
  });

  describe('onClick', () => {
    it('should emit dropdownToggled when onClick is called', () => {
      fixture.detectChanges();
      component.items = new Array<BsBaseItem>();
      const item = new BsBaseItem('Item1');
      item.visible = true;
      item.key = '1';

      const spy = jest.spyOn(component.dropdownToggled, 'emit');
      component.onClick();
      expect(spy).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
