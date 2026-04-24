import { ComponentFixture, fakeAsync, TestBed, tick } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { TestHelper } from '../../test-helper';

import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { BsBaseItem, HierarchicalItem } from "../bs-dropdown/base-dropdown/base-dropdown";
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";
import { BsComboBoxComponent } from "./bs-combobox.component";

describe(BsComboBoxComponent.name, () => {
  let component: BsComboBoxComponent;
  let fixture: ComponentFixture<BsComboBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [BsComboBoxComponent, TextInputErrorComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "bscb";
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.selectedItem).toBeUndefined();

      const helper = new TestHelper(fixture.debugElement);
      // Must have these
      expect(helper.mustHaveIds([`${component.id}Button`, `${component.id}Sel`, `${component.id}List`])).toEqual([]);
    });
  });

  describe('itemClicked', () => {
    it('should work with items', () => {
      component.textPath = "name";
      component.keyPath = "id";
      component.itemsSource = [{ id: 1, name: "Name1" }, { id: 2, name: "Name2", key: "2" }, { id: 3, name: "Name3" }];

      // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
      if (!component.items)
        component.items = BsBaseItem.sourceToItems(component.itemsSource, (text: string) => new BsBaseItem(text), component.textPath, component.keyPath);
      const event = {stopPropagation: () => {}} as MouseEvent;
      component.usedByFlexGrid = true;
      component.itemClicked(component.items[1], event);
      fixture.detectChanges();

      expect(component.selectedItem).toBeDefined();
      component.itemsSource = [new Date()];

      component.items = BsBaseItem.sourceToItems(component.itemsSource, (text: string) => new BsBaseItem(text));
      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Sel`);
      expect(elem).toBeDefined();
      expect(elem.textContent).toBe("Name2 ");
    });

    it('verifying else part with itemClicked', () => {
      component.onItem = undefined;
      component.id = undefined;
      const textPath = "name";
      const keyPath = "id";
      const event = {stopPropagation: () => {}} as MouseEvent;
      const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }, { name: "name", id: "1", key: "1", text: undefined, textPath, keyPath }];
      const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1" }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
      component.itemClicked(items[3], event);
      expect(component.items.length).toBe(3)
    })
  });

  describe('disabled', () => {
    it('can be disabled', () => {
      component.disabled = true;
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const button = helper.getById<HTMLButtonElement>(`${component.id}Button`);
      expect(button.disabled).toBeTruthy();
    });
  });

  describe('selectedValue', () => {
    it('should get correct selected value and borderBottom', () => {
      component._selectedValue = "item2"
      const selectedValue = component.selectedValue;
      expect(selectedValue).toBe('item2');

      component.isCssNoBorder = true;
      let borderBottom = component.borderBottom;
      expect(borderBottom).toBe('none');

      component.focused = true;
      borderBottom = component.borderBottom;
      expect(borderBottom).toBe('2px solid #009AD9');

      component.dropDownErrorCode = "error"
      borderBottom = component.borderBottom;
      expect(component.borderBottom).toBe('2px solid #E72B2D');
    })
  });

  describe('onFocusOut', () => {
    it('onFocusOut', () => {

      const event = { preventDefault: () => { }, stopPropagation: () => { } } as FocusEvent;
      component.onFocusOut(event);

      component._selectedItem = {name: "name", id: "1", key: "1", text: "name"}
      const selectedItem = component.selectedItem;
      component.onFocusOut(event);
      expect(component.dropDownErrorCode).toBeUndefined();

      component.id = "1";
      component.onFocusOut(event);
      expect(component.focused).toBeFalsy();
    })
  });

  describe('selectedItem', () => {
    it('verifying else part for setting values to selectedItem and selectedvalue properities', () => {
      component.items = undefined;
      component.keyPath = undefined;
      component.selectedItem = undefined;
      fixture.detectChanges();
      expect(component._selectedSourceItem).toBe(undefined);

      component.selectedValue = undefined;
      fixture.detectChanges();
      expect(component._selectedValue).toBe(undefined);

      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", childList :{ name: "item1child", id: "101", text: "item1child", key: "1@item1"} }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1" }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
      component.selectedValue = '1@item1';
      fixture.detectChanges();
      expect(component._selectedValue).toBe('1@item1');
    })
  });

  describe('validateSelectedValue', () => {
    it('validate Selected Value', () => {
      component.OnValidateSelectedValue = undefined;
      component.validateSelectedValue();
      fixture.detectChanges();

      component.OnValidateSelectedValue = new EventEmitter();
      const spy = jest.spyOn(component.OnValidateSelectedValue, 'emit')
      component.validateSelectedValue();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('backgroundColor', () => {
    it('set background Color', () => {
      component.inheritBackground = true;
      const backgroundColor = component.backgroundColor;
      expect(backgroundColor).toBe('inherit');
    });
  });

  describe('ngOnChanges', () => {
    it('On input value Changes', () => {
      const textPath = "name";
      const keyPath = "id";
      const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }];
      const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
      fixture.detectChanges();

      component.isHierarchyAvailable = false;
      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];

      component.itemsSource = component.items;

      component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
      fixture.detectChanges();
      expect(component.itemsSource.length).toBe(3);
    });

    it('more functions covered from ngOnChanges', () => { // COVERAGE_ONLY
      const items = []
      component._selectedSourceItem = "1";
      component.isHierarchyAvailable = false;
      component.ngOnChanges({ items: <any>{ currentValue: items } });
      fixture.detectChanges();

      component._selectedSourceItem = undefined;
      component._selectedValue = "1";
      component.isHierarchyAvailable = false;
      component.ngOnChanges({ items: <any>{ currentValue: items } });
      fixture.detectChanges();

      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }]  as unknown as BsBaseItem[];
      component.isHierarchyAvailable = true;
      component.itemsSource = component.items;
      component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
      fixture.detectChanges();
      expect(component.itemsSource.length).toBe(3);
    });
  });

  describe('onClickEditableText', () => {
    it('on Click Editable Text',()=>{
      document.getElementById(component.id + "TextInput");
      const spy = jest.spyOn(component,'expand');
      component.onClickEditableText({} as MouseEvent);
      expect(spy).toHaveBeenCalled();
      expect(component.focused).toBeTruthy();
    });
  });

  describe('onClickRightIcon', () => {
    it('should expand and focus when onClickRightIcon',()=>{
      document.getElementById(component.id + "TextInput");
      const spy = jest.spyOn(component,'expand');
      component.onClickRightIcon({} as MouseEvent);
      expect(spy).toHaveBeenCalled();
      expect(component.focused).toBeTruthy();
    });
  });

  describe('toggleExpandCollapse', () => {
    it("toggle dropdown",()=>{
      
      component.items = new Array<BsBaseItem>();
      const item = new BsBaseItem('Item1');
      item.visible = true;
      item.key = '1';

      document.getElementById(component.id + "List").classList.add('show');
      component.toggleExpandCollapse();
      component.collapse();
      expect(document.getElementById(component.id + "List").classList.contains('show')).toBeFalsy();
      component.toggleExpandCollapse();
      expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();
      document.getElementById(component.id + "List").classList.add('show');
      document.createElement('div').focus();
      fixture.detectChanges();

      component.collapse();
      expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();
      
    });

    it('toggle dropdown, collapse and expand else case',()=>{
      document.getElementById(component.id + "List").id = "List";
      fixture.detectChanges();
      component.toggleExpandCollapse();
      component.collapse();
      component.expand();
      expect(document.getElementById(component.id + "List")).toBeNull();

    })
  });

  describe('onBlurEditableText', () => {
    it('Editable text on Focus and blur ',()=>{
      component.editable = false;
      component.inputKeyDown({ key: KeyboardEventKey.ArrowDown} as KeyboardEvent);
      fixture.detectChanges();
      
      component.onBlurEditableText({} as FocusEvent);

      component.onFocusEditableText({} as FocusEvent);
      expect(component.focused).toBeTruthy();
    });
  });

  describe('onFocus', () => {
    it('onFocus',()=>{
      component.onFocus({stopPropagation:()=>{}, preventDefault:()=>{}} as FocusEvent);
      expect(component.focused).toBeTruthy();
    });
  });

  describe('onKeyDownItem', () => {
    it('should validate onKeyDownItem()', () => {
      const item = {disabled: false, key: "A Substructure", text: "A Substructure", visible: true } as BsBaseItem;
      const item1 = {disabled: false, key: "B Shell", text: "B Shell", visible: true } as BsBaseItem;
      component.items = [item, item1];
      component.id = "123";
      component.editable = true;
      component.onKeyDownItem({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, item);
      expect(component.visibleItems.length).toBe(2);

      component.onKeyDownItem({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, item);
      expect(component.visibleItems.length).toBe(2);
    })
  });

  describe('onInputKeyDown', () => {
    it('should close dropdown while pressing esc',()=>{
      const event = { key: KeyboardEventKey.Escape, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
      const spy = jest.spyOn(event, 'stopPropagation');
      component.onInputKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('general', () => {
    it('should validate itemClicked and set value to selectedItem and selectedvalue properities', () => {
      const textPath = "name";
      const keyPath = "id";
      const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }];
      const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
      const event = {stopPropagation: () => {}} as MouseEvent;
      component.onItem = new EventEmitter();
      component.isHierarchyAvailable = true;
      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
      component.itemClicked(items[2], event);
      fixture.detectChanges();
      component.itemClicked(items[1], event);
      expect(component.items[1].childList).toBeDefined();
      component.onItem = undefined;

      component.itemClicked(items[2], event);
      expect(component.items.length).toBe(3);
      expect(component.items[2].childList).toBeUndefined();
      fixture.detectChanges();
      component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }] as unknown as BsBaseItem[];
      component.itemClicked({key:'key'}, event);

      //set value to selectedItem and selectedvalue properities
      component.keyPath = undefined;
      component.hierarchy = "1";
      component.selectedItem = '2';
      fixture.detectChanges();
      expect(component._selectedSourceItem).toBe('2');

      component.keyPath = "1";
      component.hierarchy = "1";
      component.selectedItem = '2';
      fixture.detectChanges();
      expect(component._selectedSourceItem).toBe('2');


      component.selectedValue = "1"
      fixture.detectChanges();
      expect(component._selectedValue).toBe('1');

    component.selectedValue = "5"
    fixture.detectChanges();
    expect(component._selectedValue).toBe('5');
  });

  it('verifying else part with itemClicked', () => {
    component.onItem = undefined;
    component.id = undefined;
    const textPath = "name";
    const keyPath = "id";
    const event = {stopPropagation: () => {}} as MouseEvent;
    const source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }, { name: "name", id: "1", key: "1", text: undefined, textPath, keyPath }];
    const items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1" }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
    component.itemClicked(items[3], event);
    expect(component.items.length).toBe(3)
  })

  it('verifying else part for setting values to selectedItem and selectedvalue properities', () => {
    component.items = undefined;
    component.keyPath = undefined;
    component.selectedItem = undefined;
    fixture.detectChanges();
    expect(component._selectedSourceItem).toBe(undefined);

    component.selectedValue = undefined;
    fixture.detectChanges();
    expect(component._selectedValue).toBe(undefined);

    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", childList :{ name: "item1child", id: "101", text: "item1child", key: "1@item1"} }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1" }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
    component.selectedValue = '1@item1';
    fixture.detectChanges();
    expect(component._selectedValue).toBe('1@item1');
  })

  it('validate Selected Value', () => {
    component.OnValidateSelectedValue = undefined;
    component.validateSelectedValue();
    fixture.detectChanges();

    component.OnValidateSelectedValue = new EventEmitter();
    const spy = jest.spyOn(component.OnValidateSelectedValue, 'emit')
    component.validateSelectedValue();
    expect(spy).toHaveBeenCalled();
  });

  it('set background Color', () => {
    component.inheritBackground = true;
    const backgroundColor = component.backgroundColor;
    expect(backgroundColor).toBe('inherit');
  });

  it('on item KeyUp', () => {
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1" }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1" }, { text: "item3", key: "3" }] as unknown as BsBaseItem[];
    const event = { key: KeyboardEventKey.Space } as KeyboardEvent;
    component.onKeyUpChoice(event, component.items[1]);
    expect(component.items.length).toBe(3);

    const eve = {stopPropagation: () => {}} as MouseEvent;
    const event1 = { key: KeyboardEventKey.End } as KeyboardEvent;
    component.onKeyUpChoice(event1, component.items[1]);
    expect(component.items.length).toBe(3);
    component.itemClicked(component.items[1], eve);
    expect(component.items[1].childList).toBeUndefined();

      const event2 = { key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
      const spy = jest.spyOn(event2, 'preventDefault');
      component.onKeyPress(event2);
      expect(spy).not.toHaveBeenCalled();

      const event3 = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
      const spy1 = jest.spyOn(event3, 'preventDefault');
      component.onKeyPress(event3);
      expect(spy1).toHaveBeenCalled();
    });

    it('on input KeyDown and Keyup',()=>{

      const element = document.createElement("input");
      element.value ='new';
      const elm = element as EventTarget;
      fixture.detectChanges();

    component.editable = false;
    
    component.buttonKeyDown({ key: KeyboardEventKey.Enter, preventDefault:()=>{}, stopPropagation:()=>{}} as KeyboardEvent);
    expect(component.focused).toBeTruthy();
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();

    component.onClickEditableText({} as MouseEvent);
    component.onBlurEditableText({} as FocusEvent);

    component.collapse();
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeFalsy();

    component.buttonKeyDown({ key: KeyboardEventKey.ArrowDown, preventDefault:()=>{}, stopPropagation:()=>{}} as KeyboardEvent);
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();
    
    component.onBlurEditableText({} as FocusEvent);
    component.editable = false;

      component.inputKeyUp({ target: elm, key: KeyboardEventKey.Tab, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.Shift, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, code: "ShiftLeft", preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowUp, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowLeft, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowRight, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.Backspace, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.Space, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowDown, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
      component.inputKeyUp({ target: elm, code: "ctrl", preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);

    component.editable = true;
    component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowUp, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
    component.inputKeyUp({ target: elm, key: KeyboardEventKey.ArrowDown, preventDefault:()=>{}, stopPropagation:()=>{} } as KeyboardEvent);
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();
    expect(component.focused).toBeTruthy();
  });

  it('on Click Editable Text',()=>{
    document.getElementById(component.id + "TextInput");
    const spy = jest.spyOn(component,'expand');
    component.onClickEditableText({} as MouseEvent);
    expect(spy).toHaveBeenCalled();
    expect(component.focused).toBeTruthy();
  });

  it('should expand and focus when onClickRightIcon',()=>{
    document.getElementById(component.id + "TextInput");
    const spy = jest.spyOn(component,'toggleExpandCollapse');
    component.onClickRightIcon({stopPropagation: ()=>{}, preventDefault: ()=>{}} as MouseEvent);
    expect(spy).toHaveBeenCalled();
    expect(component.focused).toBeTruthy();
  });

  it("toggle dropdown", fakeAsync(()=>{
    
    component.items = new Array<BsBaseItem>();
    const item = new BsBaseItem('Item1');
    item.visible = true;
    item.key = '1';

    document.getElementById(component.id + "List").classList.add('show');
    component.toggleExpandCollapse();
    tick(20);
    component.collapse();
    tick(20);
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeFalsy();

    component.toggleExpandCollapse();
    tick(20);
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeTruthy();

    document.getElementById(component.id + "List").classList.add('show');
    document.createElement('div').focus();
    fixture.detectChanges();
    component.collapse();
    tick(20);
    expect(document.getElementById(component.id + "List").classList.contains('show')).toBeFalsy();
    
  }));

  it('toggle dropdown, collapse and expand else case', fakeAsync(()=>{
    document.getElementById(component.id + "List").id = "List";
    fixture.detectChanges();
    component.toggleExpandCollapse();
    tick(20);

    component.collapse();
    tick(20);
    component.expand();
    tick(20);
    expect(document.getElementById(component.id + "List")).toBeNull();
  }));

  it('Editable text on blur and focus',()=>{
    component.editable = true;
    
    component.onBlurEditableText({} as FocusEvent);

    component.onFocusEditableText({} as FocusEvent);
    expect(component.focused).toBeTruthy();
  });

  it('onFocus',()=>{
    component.onFocus({stopPropagation:()=>{}, preventDefault:()=>{}} as FocusEvent);
    expect(component.focused).toBeTruthy();
  });

  it('should validate onKeyDownItem()', () => {
    const item = {disabled: false, key: "A Substructure", text: "A Substructure", visible: true } as BsBaseItem;
    const item1 = {disabled: false, key: "B Shell", text: "B Shell", visible: true } as BsBaseItem;
    component.items = [item, item1];
    component.id = "123";
    component.editable = true;
    component.onKeyDownItem({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, item);
    expect(component.visibleItems.length).toBe(2);

    component.onKeyDownItem({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, item);
    expect(component.visibleItems.length).toBe(2);
  })

  it('should select choice when arrow up and down and revert when cancel', fakeAsync(() => {
    const item1 = {disabled: false, key: "A Substructure", text: "A Substructure", visible: true } as BsBaseItem;
    const item2 = {disabled: false, key: "B Shell", text: "B Shell", visible: true } as BsBaseItem;
    component.items = [item1, item2];
    component.id = "123";
    component.editable = false;
    component.focused = true;
    fixture.detectChanges();

    component.expand();
    tick(20);
    fixture.detectChanges();

    component.onKeyDownItem({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, item1);
    fixture.detectChanges();
    expect(component.selectedItem.text).toBe(item2.text);

    component.onKeyDownItem({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, item2);
    fixture.detectChanges();
    expect(component.selectedItem.text).toBe(item1.text);

    component.onKeyDownItem({ key: KeyboardEventKey.Escape } as KeyboardEvent, item1);
    fixture.detectChanges();
    expect(component.selectedItem).toBe(undefined);
  }))

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
