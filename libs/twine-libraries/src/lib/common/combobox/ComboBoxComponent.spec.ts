import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { ComboBoxComponent, BaseComboComponent } from "./ComboBoxComponent";
import { EventEmitter } from "@angular/core";
import { TestHelper } from "libs/twine-libraries/src/test/TestHelper";
import { Key } from '@grapecity/wijmo';

describe(ComboBoxComponent.name, () => {
  let component: ComboBoxComponent;
  let fixture: ComponentFixture<ComboBoxComponent>;

  // let component1: BaseComboComponent;
  // let fixture1: ComponentFixture<BaseComboComponent>;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [ComboBoxComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComboBoxComponent);
    component = fixture.componentInstance;
    component.id = "1";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('validateSelectedValue', () => {
  //   component.OnValidateSelectedValue = undefined;
  //   component.validateSelectedValue();
  //   fixture.detectChanges();

  //   component.OnValidateSelectedValue = new EventEmitter();
  //   const spy = spyOn(component.OnValidateSelectedValue, 'emit')
  //   component.validateSelectedValue();
  //   expect(spy).toHaveBeenCalled();
  // });

  // it('onFocusMethod', () => {
  //   component.OnFocusEvent = undefined;
  //   component.onFocusMethod(event)
  //   fixture.detectChanges();

  //   component.OnFocusEvent = new EventEmitter();
  //   const spy = spyOn(component.OnFocusEvent, 'emit')
  //   component.onFocusMethod(event)
  //   expect(spy).toHaveBeenCalled();
  // });

  // it('loadSelectedText', () => {
  //   component.selectedValue = "1"
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.loadSelectedText();
  //   expect(component.selectedText).toBe(component.source[0].name);
  //   fixture.detectChanges();

  //   component.selectedValue = "5"
  //   component.loadSelectedText();
  //   fixture.detectChanges();

  //   component.onSelect(undefined);
  //   fixture.detectChanges();
  //   expect(component.source).toBeDefined();

  //   component.magicLabelHack = "name";
  //   component.alwaysShowLabel = true;
  //   component.onSelect(component.source[0]);
  //   fixture.detectChanges();
  //   expect(component.source).toBeDefined();

  //   component.alwaysShowLabel = false;
  //   component.showMagicLabel;
  //   expect(component.alwaysShowLabel).toBeFalsy();
  //   fixture.detectChanges();

  //   component.alwaysShowLabel = true;
  //   component.showMagicLabel;
  //   fixture.detectChanges();

  //   component.disabled = true;
  //   component.onClick();
  //   fixture.detectChanges();
  //   expect(component.focused).toBeTruthy();

  //   component.visible = true;
  //   component.disabled = false;
  //   component.onClick();
  //   fixture.detectChanges();
  //   // expect(component.tabDown).toBeTruthy();
  //   expect(component.visible).toBeFalsy();

  //   component.onScroll(event);
  //   fixture.detectChanges();
  // });

  // it('onFocusOut', () => {
  //   let event = {preventDefault: () => {}, stopPropagation: () => {}} as Event;
  //   component.id = "1";
  //   component.isError = false;
  //   component.hasError;
  //   const helper = new TestHelper(fixture.debugElement);
  //   component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
  //   component.OnFocusOutEvent = new EventEmitter();
  //   component.onFocusOut(event);
  //   fixture.detectChanges();

  //   component.OnFocusOutEvent = undefined;
  //   component.onFocusOut(event);
  //   fixture.detectChanges();

  //   component.hoverRow = "white";
  //   component.onFocusOut(event);
  //   fixture.detectChanges();

  // });
  // it('onFocusOut', () => {
  //   let event = {preventDefault: () => {}, stopPropagation: () => {}} as Event;
  //   component.isError = true;
  //   component.hasError;
  //   component.onFocusOut(event);
  //   fixture.detectChanges();

  // });

  // it('onKeyUp', () => {
  //   component.id = "1";
  //   const helper = new TestHelper(fixture.debugElement);
  //   component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
  //   component.onKeyUp({ keyCode: Key.Tab } as KeyboardEvent)
  //   fixture.detectChanges();

  //   component.onKeyUp({ keyCode: Key.Delete } as KeyboardEvent)
  //   fixture.detectChanges();

  //   // component.onItemKeyDown( {keyCode: Key.Down} as KeyboardEvent)
  //   // fixture.detectChanges();

  //   // component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   // component.keyIndex = 1;
  //   // component.topIndex = 1;
  //   // component.onItemKeyDown({ keyCode: Key.Down } as KeyboardEvent)
  //   // fixture.detectChanges();
  // });

  // xit('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }, { name: "name4", id: "5", key: "5", text: "name4" }];
  //   component.keyIndex = 2;
  //   component.topIndex = 1;
  //   component.scrollHeight = 1;
  //   let event = { keyCode: Key.Down, preventDefault: () => { } } as KeyboardEvent;
  //   component.onItemKeyDown(event);
  //   fixture.detectChanges();
  // });

  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.keyIndex = 1;
  //   component.topIndex = undefined;
  //   let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
  //   component.onItemKeyDown(event);
  //   fixture.detectChanges();
  // });

  // it('should work with onItemKeyDown using Up key', () => {
  //   // component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   // component.keyIndex = 1;
  //   // component.topIndex = 2;
  //   // component.scrollHeight = 5;
  //   // let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
  //   // const helper = new TestHelper(fixture.debugElement);
  //   // component.id = "1"
  //   // component.divComboItems = helper.getById(`${component.id}Suggestions`) as HTMLElement;
  //   // component.onItemKeyDown(event);
  //   // fixture.detectChanges();
  // });


  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [];
  //   component.keyIndex = undefined;
  //   let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
  //   component.onItemKeyDown(event);
  //   fixture.detectChanges();
  // });

  // it('should work with onItemKeyDown using Up key', () => {
  //   // component.source = [];
  //   // component.keyIndex = undefined;
  //   // let event = { keyCode: Key.Down, preventDefault: () => { } } as KeyboardEvent;
  //   // component.onItemKeyDown(event);
  //   // fixture.detectChanges();
  // });



  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.keyIndex = 2;
  //   component.onItemKeyDown({ keyCode: Key.Enter } as KeyboardEvent)
  //   fixture.detectChanges();
  // });

  // it('should work with onItemKeyDown using Up key', () => {
  //   component.keyIndex = -1;
  //   component.onItemKeyDown({ keyCode: Key.Enter } as KeyboardEvent)
  // })
  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.keyIndex = 1;
  //   component.onItemKeyDown({ keyCode: Key.Space } as KeyboardEvent)
  //   fixture.detectChanges();
  // })
  // it('should work with onItemKeyDown using Up key', () => {
  //   component.keyIndex = -1;
  //   let event = { keyCode: Key.Space, preventDefault: () => { } } as KeyboardEvent;

  //   component.onItemKeyDown(event);
  // })

  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.keyIndex = 1;
  //   component.onItemKeyDown({ keyCode: Key.Escape } as KeyboardEvent)
  //   fixture.detectChanges();
  // })

  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.OnFocusOutEvent = new EventEmitter();
  //   let event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.onItemKeyDown(event)
  //   fixture.detectChanges();
  // })

  // it('should work with onItemKeyDown using Up key', () => {
  //   component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.isError = true;
  //   component.hasError;
  //   let event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.onItemKeyDown(event)
  //   fixture.detectChanges();
  // })

  // //onWheel
  // it('onWheel', () => {
  //   component.isIconItemList = true;
  //   component.itemListWidth = "20"
  //   component.onWheel(event as WheelEvent);
  //   fixture.detectChanges();

  //   // component.userOption = true;
  //   // component.isIconItemList = false;
  //   // component.onWheel(event as WheelEvent);
  //   // fixture.detectChanges();

  //   // component.isIconItemList = undefined;
  //   // component.onWheel(event as WheelEvent);
  //   // fixture.detectChanges();
  // })

  // it('onWheel', () => {
  //   component.userOption = true;
  //   component.isIconItemList = false;
  //   component.onWheel(event as WheelEvent);
  //   fixture.detectChanges();
  // })

  // it('onWheel', () => {
  //   component.isIconItemList = undefined;
  //   component.onWheel(event as WheelEvent);
  //   fixture.detectChanges();
  // })
  // it('onKeyDown', () => {
  //   let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.keySuggestion = "1";
  //   component.isError = true;
  //   component.hasError;
  //   component.onKeyDown(event);
  //   fixture.detectChanges();
  // });

  // it('onKeyDown', () => {
  //   let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.keySuggestion = undefined;
  //   component.isError = true;
  //   component.hasError;
  //   component.keyIndex = -1;
  //   component.onKeyDown(event);
  //   fixture.detectChanges();
  // });

  // it('onKeyDown', () => {
  //   let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.isError = true;
  //   component.hasError;
  //   component.onKeyDown(event);
  //   fixture.detectChanges();

  // })

  // it('onKeyDown', () => {

  //   let event = { keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   component.isError = false;
  //   component.hasError;
  //   component.tabDown = false;
  //   component.visible = false;
  //   component.onKeyDown(event);
  //   fixture.detectChanges();
  // })

  // it('onKeyDown', () => {
  //   let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
  //   // component.isError = false;
  //   // component.hasError;
  //   component.tabDown = true;
  //   component.visible = true;
  //   component.onKeyDown(event);
  //   fixture.detectChanges();

  //   component.hoverRow = "1"
  //   component.onRowEnter('1');
  //   expect(component.keySuggestion).toBe('1');
  //   fixture.detectChanges();

  //   component.hoverRow = '1';
  //   component.onRowEnter(undefined);
  //   expect(component.keySuggestion).toBe('1');
  //   fixture.detectChanges();

  //   component.onRowLeave('1');
  //   expect(component.keySuggestion).toBe('');
  //   fixture.detectChanges();

  //   component.hoverRow = "grey";
  //   component.bgColor("grey");
  //   expect(component.keySuggestion).toBe('white');
  //   fixture.detectChanges();
  // });

  // it('ngAfterViewInit', () => {
  //   component.id = "1";
  //   component.userOption = true;
  //   component.ngAfterViewInit();
  // })
  // it('ngOnChanges', () => {
  //   const available = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
  //   component.source = available;
  //   component.ngOnChanges({ source: <any>{ currentValue: available, selectedValue: available[1] } });
  //   expect(component.source.length).toBe(3);
  // });
});
