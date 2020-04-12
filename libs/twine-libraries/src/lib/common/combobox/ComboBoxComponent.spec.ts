import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { ComboBoxComponent, BaseComboComponent } from "./ComboBoxComponent";
import { EventEmitter } from "@angular/core";
import { TestHelper } from "libs/twine-libraries/src/test/TestHelper";
import { Key } from '@grapecity/wijmo';
import { UnitDeleted } from "libs/twine-persist/src/lib/+state/units/units.actions";
import { ComboHelper } from "./BaseComboComponent";

fdescribe(ComboBoxComponent.name, () => {
  let component: ComboBoxComponent;
  let fixture: ComponentFixture<ComboBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [ComboBoxComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComboBoxComponent);
    component = fixture.componentInstance;
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.id = "1";
    fixture.detectChanges();
  });

  it('should create', () => {
    component.userOption = true;
    expect(component).toBeTruthy();
  });

  it('validateSelectedValue', () => {
    component.OnValidateSelectedValue = undefined;
    component.validateSelectedValue();
    expect( component.OnValidateSelectedValue).toBeUndefined();
    component.OnValidateSelectedValue = new EventEmitter();
    const spy = spyOn(component.OnValidateSelectedValue, 'emit')
    component.validateSelectedValue();
    expect(spy).toHaveBeenCalled();
  });

  it('onFocusMethod', () => {
    component.source = undefined;
    component.selectedValue = "5"
    component.loadSelectedText();
    expect(component.source).toBeUndefined();

    component.OnFocusEvent = undefined;
    component.onFocusMethod(event)
    expect(component.OnFocusEvent).toBeUndefined();
    component.OnFocusEvent = new EventEmitter();
    const spy = spyOn(component.OnFocusEvent, 'emit')
    component.onFocusMethod(event)
    expect(spy).toHaveBeenCalled();
  });

  it('should work with loadSelectedText, showMagicLabel & onCick', () => {
    component.onScroll(event);
    component.selectedValue = "1"
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.loadSelectedText();
    expect(component.selectedText).toBe(component.source[0].name);

    component.alwaysShowLabel = true;
    component.showMagicLabel;
    component.label = "name"
    component.magicLabelHack = "test";
    component.onSelect(undefined);
    expect(component.source).toBeDefined();

    component.alwaysShowLabel = false;
    component.showMagicLabel;
    expect(component.showMagicLabel).toBeTruthy();

    component.alwaysShowLabel = true;
    component.showMagicLabel;
    expect(component.showMagicLabel).toBeTruthy();

    component.disabled = true;
    component.onClick();
    expect(component.focused).toBeTruthy();

    component.visible = false;
    component.disabled = false;
    component.onClick();
    expect(component.visible).toBeTruthy();
  });

  it('onFocusOut', () => {
    let event = { preventDefault: () => { }, stopPropagation: () => { } } as Event;

    component.OnFocusOutEvent = new EventEmitter();
    component.onFocusOut(event);
    expect(component.OnFocusOutEvent).toBeDefined();
    expect(component.hasError).toBeFalsy();

    component.OnFocusOutEvent = undefined;
    component.onFocusOut(event);
    expect(component.OnFocusOutEvent).toBeUndefined();

    component.hoverRow = "white";
    component.onFocusOut(event);
    expect(component.hoverRow).toBeDefined();

    component.id = "1";
    component.isError = false;
    component.hasError;
    const helper = new TestHelper(fixture.debugElement);
    component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
    component.OnFocusOutEvent = new EventEmitter();
    component.onFocusOut(event);
    expect(component.hasError).toBeFalsy();
    expect(component.OnFocusOutEvent).toBeDefined();

    component.disabled = true;
    component.visible = false;
    component.onClick();
    // expect(component.tabDown).toBeTruthy();
  });

  it('else part with onFocusOut', () => {
    let event = { preventDefault: () => { }, stopPropagation: () => { } } as Event;
    component.isError = true;
    component.hasError;
    component.divCombo = undefined;
    component.onFocusOut(event);
    expect(component.hasError).toBeTruthy();
  });

  it('verify onFocusOut with defined divCombo and haserror', () => {
    let event = { preventDefault: () => { }, stopPropagation: () => { } } as Event;
    component.id = "1";
    component.isError = true;
    component.hasError;
    const helper = new TestHelper(fixture.debugElement);
    component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
    component.onFocusOut(event);
    expect(component.hasError).toBeTruthy();
    expect(component.divCombo).toBeDefined();
  });

  it('onKeyUp', () => {
    component.onKeyUp({ keyCode: Key.Delete } as KeyboardEvent);
    component.id = "1";
    const helper = new TestHelper(fixture.debugElement);
    component.divCombo = helper.getById(`${component.id}`) as HTMLElement;
    component.onKeyUp({ keyCode: Key.Tab } as KeyboardEvent)
    expect(component.divCombo).toBeDefined();

    component.id = undefined;
    component.divCombo = undefined
    component.onKeyUp({ keyCode: Key.Tab } as KeyboardEvent)
    expect(component.divCombo).toBeUndefined();
    expect(component.focused).toBe(true);
  });

  it('should work with onItemKeyDown using Down key', () => {
    let event = { keyCode: Key.Down, preventDefault: () => { } } as KeyboardEvent;
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }, { name: undefined, id: "5", key: "5", text: "name4" }];   
    component.onSelect(component.source[3]);
    expect(component.source).toBeDefined();
    expect(component.selectedItem).toBe(component.source[3]);
    
    component.keyIndex = 2;
    component.topIndex = 1;
    component.scrollHeight = 1;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined()
  });

  xit('should work with onItemKeyDown using Up key', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.keyIndex = 1;
    component.topIndex = 3;
    component.divComboItems = document.getElementById("navigation");
    component.divComboItems.getElementsByTagName("DIV")[component.keyIndex] as HTMLElement;
    let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined()
  });

  it('should work with onItemKeyDown using Up key with defined keyIndex', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.keyIndex = 1;
    component.topIndex = undefined;
    let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined();
  });

  it('should work with onItemKeyDown using Up key with undefined keyIndex value', () => {
    component.source = [];
    component.keyIndex = undefined;
    component.divComboItems = document.getElementById("navigation");
    let event = { keyCode: Key.Up, preventDefault: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toEqual([]);
  });

  it('should work with onItemKeyDown using Enter key with positive keyindex value', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.keyIndex = 2;
    component.onItemKeyDown({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.source).toBeDefined();
    expect(component.selectedItem).toBe(component.source[2]);
  });

  it('should work with onItemKeyDown using Enter key with negative key index value', () => {
    component.keyIndex = -1;
    component.onItemKeyDown({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.keyIndex).toBe(-1);
  })
  it('should work with onItemKeyDown using Space key', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.keyIndex = 1;
    let event = { keyCode: Key.Space, preventDefault: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined();
    expect(component.selectedItem).toBe(component.source[1]);
  })
  it('should work with onItemKeyDown using Up key', () => {
    component.keyIndex = -1;
    let event = { keyCode: Key.Space, preventDefault: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.visible && component.tabDown).toBeFalsy()
  })

  it('should work with onItemKeyDown using Escape key', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.keyIndex = 1;
    component.onItemKeyDown({ keyCode: Key.Escape } as KeyboardEvent)
    expect(component.keyIndex).toBe(1)
  })

  it('should work with onItemKeyDown using Up key with OnFocusOutEvent ', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.OnFocusOutEvent = new EventEmitter();
    let event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined()
  })

  it('should work with onItemKeyDown using Tab key when OnFocusOutEvent isundefined', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.OnFocusOutEvent = undefined;
    let event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);
    expect(component.source).toBeDefined()
  })

  it('should work with onItemKeyDown using Tab key with iserror to be true', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.isError = true;
    component.hasError;
    let event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onItemKeyDown(event);  
    expect(component.source).toBeDefined();
    expect(component.hasError).toBeTruthy();
    expect(component.focused).toBeTruthy();
    expect(component.visible).toBeFalsy();
    expect(component.tabDown).toBeFalsy();
  })

  //onWheel
  it('onWheel', () => {
    component.isIconItemList = true;
    component.itemListWidth = "732px"
    component.onWheel(event as WheelEvent);
    expect(component.isIconItemList).toBeTruthy();
    expect(component.divComboItems.style.width).toBe('732px')
  })

  it('onWelse part with onWheelheel', () => {
    component.userOption = true;
    component.isIconItemList = false;
    component.onWheel(event as WheelEvent);
    expect(component.userOption).toBeTruthy();    
    expect(component.divComboItems.style.width).toBe('230px')
  })

  it('onKeyDown', () => {
    component.source = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.keySuggestion = "1";
    component.isError = true;
    component.hasError;
    component.onKeyDown(event);
    expect(component.keySuggestion).toBeDefined();
  });

  it('verify onKeyDown when hasError to be true', () => {
    let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.keySuggestion = undefined;
    component.isError = true;
    component.hasError;
    component.keyIndex = -1;
    component.onKeyDown(event);
    expect(component.keySuggestion).toBeUndefined();
  });

  it('should work with onKeyDown with defined haserror ', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.isError = true;
    component.hasError;
    component.onKeyDown(event);
    expect(component.hasError).toBe(true);
  })

  it('verify onKeyDown with defined haserror, tabdown and visible property', () => {
    let event = { keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.isError = false;
    component.hasError;
    component.tabDown = false;
    component.visible = false;
    component.onKeyDown(event);
    expect(component.hasError).toBeFalsy();
    expect(component.tabDown).toBeTruthy();
  })

  it('should work with onKeyDown, onRowEnter & bgColor', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.tabDown = true;
    component.visible = true;
    component.onKeyDown(event);
    expect(component.tabDown).toBeTruthy();

    component.hoverRow = "1"
    component.onRowEnter('1');
    expect(component.keySuggestion).toBe('1');

    component.hoverRow = undefined;
    component.onRowEnter(undefined);
    expect(component.keySuggestion).toBe('1');

    component.onRowLeave('1');
    expect(component.keySuggestion).toBe('');

    component.keySuggestion = "grey";
    component.bgColor("grey");
    expect(component.keySuggestion).toBe('grey');
  });

  it('should get correct background color', () => {
    component.hoverRow = "grey";
    component.bgColor("grey");
    expect(component.keySuggestion).toBe('white');
  })

  it('ngOnChanges', () => {
    const available = [{ name: "name", id: "1", key: "1", text: "name" }, { name: "name1", id: "2", key: "2", text: "name1" }, { name: "name3", id: "4", key: "4", text: "name3" }];
    component.source = available;
    component.ngOnChanges({ source: <any>{ currentValue: available[0] } });
    expect(component.source.length).toBe(3);
  });

  //onDocClick
  it('onDocClick', () => {
    component.visible = true;
    const eve = { clientX: 20, clientY: 10 } as MouseEvent;
    component.onDocClick(eve);
    expect(component.keySuggestion).toBe('white');
  })

  it('else part with onDocClick', () => {
    component.visible = true;
    const eve = { clientX: undefined, clientY: undefined } as MouseEvent;
    component.onDocClick(eve);
    expect(eve.clientX).toBeUndefined();
  })
  //ComboHelper
  describe(ComboHelper.name, () => {
    it("scrollIfNeeded", () => {
      component.keyIndex = 1;
      ComboHelper.scrollIfNeeded(3, 5);
      expect(component.keyIndex).toBeDefined();
    });
  });

});
