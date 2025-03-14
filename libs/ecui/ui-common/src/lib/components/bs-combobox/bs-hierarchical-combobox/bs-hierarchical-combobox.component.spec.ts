import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { TestHelper } from '../../../test-helper';
import { KeyboardEventKey } from '../../common/keyboard';

import { EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { InputLabelComponent } from '../../input-label/input-label.component';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';
import { BsHierarchicalComboBoxComponent } from './bs-hierarchical-combobox.component';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { ErrorMessagesComponent } from '@hcworkspace/ecui/utils-common';
import { BsBaseItem, HierarchicalItem } from '../../bs-dropdown/base-dropdown/base-dropdown';
import { TextInputLogic } from '../../textinput/logic/text-input-logic';

describe(BsHierarchicalComboBoxComponent.name, () => {
  let component: BsHierarchicalComboBoxComponent;
  let fixture: ComponentFixture<BsHierarchicalComboBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        FormsModule
      ],
      declarations: [
        BsHierarchicalComboBoxComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        TextInputComponent,
        ErrorMessagesComponent
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsHierarchicalComboBoxComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.selectedItem).toBeUndefined();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`searchTextInput`, `${component.id}List`]);
  });

  it('should work with items', () => {
    component.textPath = 'name';
    component.keyPath = 'id';
    component.itemsSource = [{ id: 1, name: 'Name1' }, { id: 2, name: 'Name2', key: '2' }, { id: 3, name: 'Name3' }];

    // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
    if (!component.items)
      component.items = BsBaseItem.sourceToItems(
        component.itemsSource,
        (text: string) => new BsBaseItem(text),
        component.textPath,
        component.keyPath
      );
    // tslint:disable-next-line: deprecation
    event = { preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent;
    // tslint:disable-next-line: deprecation
    component.itemClicked(component.items[1], event);
    fixture.detectChanges();

    expect(component.selectedItem).toBeDefined();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}Sel`);
    expect(elem).toBeDefined();
  });

  it('should get correct selected value and borderBottom', () => {
    component._selectedValue = 'item2';
    const selectedValue = component.selectedValue;
    expect(selectedValue).toBe('item2');

    component.isCssNoBorder = true;
    let borderBottom = component.borderBottom;
    expect(borderBottom).toBe('none');
    component.dropDownErrorCode = undefined;
    component.focused = true;
    borderBottom = component.borderBottom;
    component.focused = false;
    component.isCssNoBorder = false;
    borderBottom = component.borderBottom;

    component.dropDownErrorCode = 'error';
    borderBottom = component.borderBottom;
    expect(component.borderBottom).toBe('2px solid #E72B2D');
  });

  it('onFocusOut', () => {
    // let textPath = "name";
    // let keyPath = "id";
    // let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }];
    // let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
    // component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }];

    // component.dropDownErrorCode = undefined;
    // component.dropDownErrorArgs = undefined;
    // component.onFocusOut();
    // fixture.detectChanges();
    // expect(component.focused).toBeFalsy();
    const event = new FocusEvent('focus');
    dispatchEvent(event);
    component.onFocusOut(event);

    component._selectedItem = { name: 'name', id: '1', key: '1', text: 'name' };
    const selectedItem = component.selectedItem;
    component.onFocusOut(event);
    expect(component.dropDownErrorCode).toBeUndefined();

    component.id = '1';
    // const spy = jest.spyOn(component.OnFocusOutEvent, 'emit');
    component.onFocusOut(event);
    expect(component.focused).toBeFalsy();
    // expect(spy).toHaveBeenCalled();
  });

  it('should validate itemClicked and set value to selectedItem and selectedvalue properities', () => {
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
    component.itemClicked(items[1], event);
    expect(component.items[1].childList).toBeDefined();
    component.onItem = undefined;

    component.itemClicked(items[2], event);
    expect(component.items.length).toBe(3);
    expect(component.items[2].childList).toBeUndefined();
    fixture.detectChanges();

    //set value to selectedItem and selectedvalue properities
    component.keyPath = undefined;
    component.hierarchy = '1';
    component.selectedItem = '2';
    fixture.detectChanges();
    expect(component._selectedSourceItem).toBe('2');

    const child = component.childSelectedItem;
    const text = component.selectedText;
    component.disabled = false;
    expect(component.color).toBe('#363545');
    component.disabled = true;
    expect(component.color).toBe('#9D9DA6');

    component.searchTextLogic = new TextInputLogic();
    component.searchTextLogic.value = 'new text';
    const icon = component.rightIcon;
    component.keyPath = '1';
    component.hierarchy = '1';
    component.selectedItem = '2';
    fixture.detectChanges();
    expect(component._selectedSourceItem).toBe('2');

    component.selectedValue = '1';
    fixture.detectChanges();
    expect(component._selectedValue).toBe('1');

    component.selectedValue = '5';
    fixture.detectChanges();
    expect(component._selectedValue).toBe('5');
  });

  it('verifying else part with itemClicked', () => {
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
    // tslint:disable-next-line: deprecation
    component.itemClicked(items[3], event);
    expect(component.items.length).toBe(3);
  });

  it('verifying else part for setting values to selectedItem and selectedvalue properities', () => {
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

  /*it('validateSelectedValue', () => {
    component.OnValidateSelectedValue = undefined;
    component.validateSelectedValue();
    fixture.detectChanges();

    component.OnValidateSelectedValue = new EventEmitter();
    const spy = jest.spyOn(component.OnValidateSelectedValue, 'emit');
    component.validateSelectedValue();
    expect(spy).toHaveBeenCalled();
  });*/

  it('backgroundColor', () => {
    component.inheritBackground = true;
    let backgroundColor = component.backgroundColor;
    expect(backgroundColor).toBe('inherit');

    component.inheritBackground = false;
    component.disabled = true;
    backgroundColor = component.backgroundColor;
    expect(backgroundColor).toBe('#F9F9FB');
  });

  it('onTabSelectItem', () => {
    component.items = [
      { name: 'item1', id: '1', text: 'item1', key: '1', url: 'item1', childList:{ name: 'item2', id: '2', text: 'item2', key: '2', url: 'item1'} },
      { name: 'item2', id: '2', text: 'item2', key: '2', url: 'item1' },
      { text: 'item3', key: '3' }
    ] as unknown as BsBaseItem[];
    const event = { key: KeyboardEventKey.Space } as KeyboardEvent;
    component.onTabSelectItem(event, 1, component.items[0]);
    expect(component.items.length).toBe(3);

    const event1 = { key: KeyboardEventKey.End } as KeyboardEvent;
    component.onTabSelectItem(event1, 1, component.items[1]);
    expect(component.items.length).toBe(3);
    component.itemClicked(component.items[1], event);
    expect(component.items[1].childList).toBeUndefined();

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
      }
    ] as unknown as BsBaseItem[];
    dispatchEvent(
      new KeyboardEvent('', {
        bubbles: true,
        cancelable: true,
      })
    );
    //component.expandHierarchy(1, component.items[1]);

    // jest.spyOn(event,'preventDefault').mockReturnValue();
    // jest.spyOn(event,'stopPropagation').mockReturnValue();

    //component.onTabSelectItem({ key: KeyboardEventKey.Space, preventDefault:() => {}, stopPropagation:()=>{} } as KeyboardEvent,1, component.items[1]);

    const event2 = { key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = jest.spyOn(event2, 'preventDefault');
    component.onKeyPress(event2);
    expect(spy).not.toHaveBeenCalled();

    const event3 = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy1 = jest.spyOn(event3, 'preventDefault');
    component.onKeyPress(event3);
    expect(spy1).toHaveBeenCalled();
  });

  it('onKeyUp', () => {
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
    component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
    expect(component.focused).toBeUndefined();
  });

  it('ngOnChanges', () => {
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
  });

  it('more functions covered from ngOnChanges', () => {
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

  it('on focus', () => {
    const spy = jest.spyOn(component.focus, 'emit');
    component.onFocus();
    expect(spy).toHaveBeenCalled();
  });

  it('on Right Icon click', () => {
    const spy = jest.spyOn(component.searchRightIconClicked, 'emit');
    component.onRightIconClick();

    expect(spy).toHaveBeenCalled();
  });

  it('on click', () => {
    fixture.detectChanges();
    component.items = new Array<BsBaseItem>();
    const item = new BsBaseItem('Item1');
    item.visible = true;
    item.key = '1';

    const spy = jest.spyOn(component.dropdownToggled, 'emit');
    component.onClick();
    expect(spy).toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
