import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { Key } from '@grapecity/wijmo';

import { BsHierarchicalComboBoxComponent } from "./BsHierarchicalComboBoxComponent"
import { BsBaseItem, HierarchicalItem, BaseDropdown } from "./BaseDropdown";
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { EventEmitter } from "@angular/core";

describe(BsHierarchicalComboBoxComponent.name, () => {
  let component: BsHierarchicalComboBoxComponent;
  let fixture: ComponentFixture<BsHierarchicalComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsHierarchicalComboBoxComponent, TextInputErrorComponent, ErrorMessagesComponent]
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon]
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
        }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BsHierarchicalComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "bscb";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.selectedItem).toBeUndefined();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`${component.id}Button`, `${component.id}Sel`, `${component.id}List`]);
  });

  it('should work with items', () => {
    component.textPath = "name";
    component.keyPath = "id";
    component.itemsSource = [{ id: 1, name: "Name1" }, { id: 2, name: "Name2", key: "2" }, { id: 3, name: "Name3" }];

    // .spec (or ChromeHeadless) calls OnInit, but not OnChanges, so do it here
    if (!component.items)
      component.items = BsBaseItem.sourceToItems(component.itemsSource, (text: string) => new BsBaseItem(text), component.textPath, component.keyPath);
    event = { preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent;
    component.itemClicked(component.items[1], event);
    fixture.detectChanges();

    expect(component.selectedItem).toBeDefined();

    const helper = new TestHelper(fixture.debugElement);
    let elem = helper.getById(`${component.id}Sel`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe("Name2");
  });

  it('can be disabled', () => {
    component.disabled = true;
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const button = helper.getById<HTMLButtonElement>(`${component.id}Button`);
    expect(button.disabled).toBeTruthy();
  });

  it('should get correct selected value and borderBottom', () => {
    component._selectedValue = "item2"
    component.selectedValue;
    expect(component.selectedValue).toBe('item2');

    component.isCssNoBorder = true;
    component.borderBottom;
    expect(component.borderBottom).toBe('none');

    component.dropDownErrorCode = "error"
    component.borderBottom;
    expect(component.borderBottom).toBe('2px solid #E72B2D');
  })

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

    component._selectedItem = {name: "name", id: "1", key: "1", text: "name"}
    component.selectedItem;
    component.onFocusOut();
    expect(component.dropDownErrorCode).toBeUndefined();
    
    component.OnFocusOutEvent = undefined;
    component.id = undefined || "1";
    // const spy = spyOn(component.OnFocusOutEvent, 'emit');
    component.onFocusOut();
    expect(component.focused).toBeFalsy();
    // expect(spy).toHaveBeenCalled();
  })

  it('should validate itemClicked and set value to selectedItem and selectedvalue properities', () => {
    let textPath = "name";
    let keyPath = "id";
    let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }];
    let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
    const event = {stopPropagation: () => {}} as MouseEvent;
    component.onItem = new EventEmitter();
    component.isHierarchyAvailable = true;
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }];
    component.itemClicked(items[2], event);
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
    let textPath = "name";
    let keyPath = "id";
    let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }, { name: "name", id: "1", key: "1", text: undefined, textPath, keyPath }];
    let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1" }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }];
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
  })

  it('validateSelectedValue', () => {
    component.OnValidateSelectedValue = undefined;
    component.validateSelectedValue();
    fixture.detectChanges();

    component.OnValidateSelectedValue = new EventEmitter();
    const spy = spyOn(component.OnValidateSelectedValue, 'emit')
    component.validateSelectedValue();
    expect(spy).toHaveBeenCalled();
  });

  it('backgroundColor', () => {
    component.inheritBackground = true;
    component.backgroundColor;
    expect(component.backgroundColor).toBe('inherit');
  });

  it('onTabSelectItem', () => {
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1" }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1" }, { text: "item3", key: "3" }];
    const event = { keyCode: Key.Space } as KeyboardEvent;
    component.onTabSelectItem(event,1, component.items[1]);
    expect(component.items.length).toBe(3);

    const event1 = { keyCode: Key.End } as KeyboardEvent;
    component.onTabSelectItem(event1,1, component.items[1]);
    expect(component.items.length).toBe(3);
    component.itemClicked(component.items[1], event);
    expect(component.items[1].childList).toBeUndefined();

    const event2 = { keyCode: Key.Delete, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
    const spy = spyOn(event2, 'preventDefault');
    component.onKeyPress(event2);
    expect(spy).not.toHaveBeenCalled();

    const event3 = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;
    const spy1 = spyOn(event3, 'preventDefault');
    component.onKeyPress(event3);
    expect(spy1).toHaveBeenCalled();
  });

  it('onKeyUp', () => {
    fixture.detectChanges();
    component.onKeyUp(({ keyCode: Key.Down } || { keyCode: Key.Up } || { keyCode: Key.Tab }) as KeyboardEvent);
    fixture.detectChanges();
    expect(component.focused).toBeTruthy();

    component.focused = undefined;
    component.onKeyUp({ keyCode: Key.Delete } as KeyboardEvent);
    expect(component.focused).toBeUndefined();
  })

  it('ngOnChanges', () => {
    let textPath = "name";
    let keyPath = "id";
    let source = [{ name: "name", id: "1", key: "1", text: "name", textPath, keyPath }, { name: "name1", id: "2", key: "2", text: "name1", textPath, keyPath }, { name: "name3", id: "4", key: "4", text: "name3", textPath, keyPath }];
    let items = HierarchicalItem.sourceToHierachichalItems(source, text => new HierarchicalItem(text), textPath, keyPath);

    component.isHierarchyAvailable = false;
    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }];
   
    component.itemsSource = component.items;

    component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
    expect(component.itemsSource.length).toBe(3);
  });

  it('more functions covered from ngOnChanges', () => {
    let items = []
    component._selectedSourceItem = "1";
    component.isHierarchyAvailable = false;
    component.ngOnChanges({ items: <any>{ currentValue: items } });
    fixture.detectChanges();

    component._selectedSourceItem = undefined;
    component._selectedValue = "1";
    component.isHierarchyAvailable = false;
    component.ngOnChanges({ items: <any>{ currentValue: items } });
    fixture.detectChanges();

    component.items = [{ name: "item1", id: "1", text: "item1", key: "1", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { name: "item2", id: "2", text: "item2", key: "2", url: "item1", isHierarchyAvailable: true, HierarchicalItem: items, childList: items }, { text: "item3", key: "3" }];
    component.isHierarchyAvailable = true;
    component.itemsSource = component.items;
    component.ngOnChanges({ itemsSource: <any>{ currentValue: component.items } });
    fixture.detectChanges();
    expect(component.itemsSource.length).toBe(3);
  })
});
