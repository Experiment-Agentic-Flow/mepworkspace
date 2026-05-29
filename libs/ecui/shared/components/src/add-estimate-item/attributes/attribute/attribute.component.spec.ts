import { AttributeComponent } from "./attribute.component";
import { Breadcrumb } from "./breadcrumb";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { WbsAttribute } from "../models/wbs-attribute";
import { FormsModule } from "@angular/forms";
import { AddEstimateTakeoffItem } from "@hcworkspace/ecui/shared/estimates/data-access";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { JsonPatch } from "@hcworkspace/ecui/utils-common";
import { WbsHierarchy, WbsItem, WbsType } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsLoadSaveServiceStub } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsTypeDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";

describe('AttributeComponent', () => {
  let component: AttributeComponent;
  let fixture: ComponentFixture<AttributeComponent>;

  function setupComponent() {
    //parent wbs type
    const wbsHierarchy = new WbsHierarchy();
    wbsHierarchy.id = '1';
    wbsHierarchy.rootWorkBreakDownTypeId = wbsHierarchy.id;
    wbsHierarchy.name = "test1";
    wbsHierarchy.code = "test1";

    //child wbs type
    const wbsType2 = new WbsType();
    wbsType2.id = '2';
    wbsType2.rootWorkBreakDownTypeId = wbsHierarchy.rootWorkBreakDownTypeId;
    wbsType2.name = "test2";
    wbsType2.code = wbsHierarchy.code + "#1";
    wbsHierarchy.wbsTypes.push(wbsType2);
    wbsType2.wbsHierarchy = wbsHierarchy;

    //child wbs type
    const wbsType3 = new WbsType();
    wbsType3.id = '3';
    wbsType3.rootWorkBreakDownTypeId = wbsHierarchy.rootWorkBreakDownTypeId;
    wbsType3.name = "test3";
    wbsType3.code = wbsHierarchy.code + "#2";
    wbsType3.parentWbsType = wbsType2;
    wbsType3.wbsHierarchy = wbsHierarchy;
    wbsHierarchy.wbsTypes.push(wbsType3);

    //all wbs types
    const allWbsTypes: WbsType[] = [];
    allWbsTypes.push(wbsType2);
    allWbsTypes.push(wbsType3);

    //set up the wbses
    component.allWbsItems = [];
    let wbs = new WbsItem();
    wbs.id = "1";
    wbs.code = "W1";
    wbs.name = "WBS 1";
    wbs.wbsType = wbsType2;
    wbsType2.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "2";
    wbs.code = "W2";
    wbs.name = "WBS 2";
    wbs.wbsType = wbsType2;
    wbsType2.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "3";
    wbs.code = "W3";
    wbs.name = "WBS 3";
    wbs.wbsType = wbsType2;
    wbsType2.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "5";
    wbs.code = "W12";
    wbs.name = "WBS 12";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "1");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "4";
    wbs.code = "W11";
    wbs.name = "WBS 11";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "1");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "6";
    wbs.code = "W21";
    wbs.name = "WBS 21";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "2");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "7";
    wbs.code = "W22";
    wbs.name = "WBS 22";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "2");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "8";
    wbs.code = "W31";
    wbs.name = "WBS 31";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "3");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "9";
    wbs.code = "W32";
    wbs.name = "WBS 32";
    wbs.parentWbsItem = component.allWbsItems.find(wi => wi.id == "3");
    wbs.wbsType = wbsType3;
    wbsType3.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);
    //set up the attribute
    component.attribute = new WbsAttribute(wbsHierarchy);
  }

  function setupComponentSimpleThreeLevel() {

    //parent wbs type
    const wbsType1 = new WbsTypeDto();
    wbsType1.id = '1';
    wbsType1.code = '1';
    wbsType1.name = "testtype";

    //level1
    const wbsType2 = new WbsTypeDto();
    wbsType2.id = '2';
    wbsType2.code = wbsType1.code + "#1";
    wbsType2.name = "level1";
    wbsType2.parentWorkBreakDownTypeId = '1';

    //level2
    const wbsType3 = new WbsTypeDto();
    wbsType3.id = '3';
    wbsType3.code = wbsType1.code + "#2";
    wbsType3.name = "level2";
    wbsType3.parentWorkBreakDownTypeId = '2';

    //level3
    const wbsType4 = new WbsTypeDto();
    wbsType4.id = '4';
    wbsType4.code = wbsType1.code + "#3";
    wbsType4.name = "level3";
    wbsType4.parentWorkBreakDownTypeId = '3';

    //all wbs types
    const allWbsTypes: WbsTypeDto[] = [];
    allWbsTypes.push(wbsType1);
    allWbsTypes.push(wbsType2);
    allWbsTypes.push(wbsType3);
    allWbsTypes.push(wbsType4);
    let wbsHierarchy = WbsHierarchy.getHierarchiesFromWbsTypeDtos(allWbsTypes)[0];

    //set up the wbses
    component.allWbsItems = [];
    let wbs = new WbsItem();
    wbs.id = "1";
    wbs.code = "W1";
    wbs.name = "WBS 1";
    wbs.wbsType = wbsHierarchy.wbsTypes.find(wt => wt.id == "2");
    wbs.wbsType.wbsItems.push(wbs);
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "2";
    wbs.code = "W11";
    wbs.name = "WBS 11";
    wbs.wbsType = wbsHierarchy.wbsTypes.find(wt => wt.id == "3");
    wbs.wbsType.wbsItems.push(wbs);
    wbs.parentWbsItem = component.allWbsItems[0];
    component.allWbsItems.push(wbs);

    wbs = new WbsItem();
    wbs.id = "3";
    wbs.code = "W111";
    wbs.name = "WBS 111";
    wbs.wbsType = wbsHierarchy.wbsTypes.find(wt => wt.id == "4");
    wbs.wbsType.wbsItems.push(wbs);
    wbs.parentWbsItem = component.allWbsItems[1];
    component.allWbsItems.push(wbs);

    //const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("wbs", 3);
    const allWbsItems: WbsItem[] = [];
    wbsHierarchy.wbsTypes.forEach(wt => wt.wbsItems.forEach(wi => allWbsItems.push(wi)));
    //set up the attribute
    component.attribute = new WbsAttribute(wbsHierarchy);
    component.allWbsItems = allWbsItems;
  }

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        // TranslocoTestingModule.forRoot({
        //   langs: { en: {} },
        //   translocoConfig: {
        //     availableLangs: ['en'],
        //      defaultLang: 'en',
        //   }
        // }),
        // TranslocoLocaleModule,
        // StoreModule.forRoot({})
      ],
      declarations: [
      ],
      providers: [
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [AttributeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AttributeComponent);
    component = fixture.componentInstance;

    setupComponent();
    const elem = document.createElement("div");
    elem.appendChild(document.createElement('div'));
    spyOn(document, 'getElementById').and.returnValue(elem as any);

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('should have wbs items', () => {
      expect(component.attribute.wbsItemsList.length).toBe(3);
    });

    it('should have no wbs selected initially', () => { // COVERAGE_ONLY
      expect(component.attribute.drilledWbsItems.length).toBe(0);
    });
  });

  describe('title', () => {
    it('should display hierarchy name only when no wbs selected, and show assigned wbs when fully selected', () => {
      expect(component.title).toBe("test1");

      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.title).toBe("test1: > W11 WBS 11");

      component.clickWbs(1);
      expect(component.title).toBe("test1: > W11 WBS 11");

      component.clickWbs(2);
      expect(component.title).toBe("test1: > W12 WBS 12");
    });
  });

  describe('codeAndNameText', () => {
    it('should return code and name concatenated when both provided, or just the one that is present', () => {
      expect(component.codeAndNameText("a", "b")).toBe("a b");
      expect(component.codeAndNameText("", "b")).toBe("b");
      expect(component.codeAndNameText("a", "")).toBe("a");
    });
  });

  describe('doFilterList', () => {
    it('should filter the list to matching items when search text is provided', () => {
      expect(component.attribute.wbsItemsList.length).toBe(3);

      component.filterText = "W1";
      component.onKeyUpTextEdit(null);
      expect(component.attribute.drilledWbsItems).toBeTruthy();
      expect(component.attribute.wbsItemsList.length).toBe(1);
      expect(component.attribute.wbsItemsList[0].code).toBe('W1');

      setupComponentSimpleThreeLevel();
      component.doFilterList("W");
      expect(component.attribute.wbsItemsList.length).toBe(1);
      expect(component.attribute.wbsItemsList[0].code).toBe('W1');
    });
  });

  describe('clickWbs', () => {
    it('should get breadcrumb with correct text and level when drilling down one level', () => {
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(1);
      expect(component.breadcrumbs[0].text).toBe('W1 WBS 1');
      expect(component.breadcrumbs[0].level).toBe(0);
      expect(component.breadcrumbs[0].wbsItem.id).toBe('1');
    });

    it('should select wbs item', () => {
      const takeoffItems: AddEstimateTakeoffItem[] = [];
      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.workBreakDownIds = {"1#3": '1', "test1#2": '1'};
      takeoffItem.isRowSelected = true;
      takeoffItem.id = '1';
      takeoffItem.code = '101';
      takeoffItem.description = "item";
      takeoffItems.push(takeoffItem);

      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.setSelectedTakeoffItems(takeoffItems);

      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.title.endsWith("WBS 11")).toBeFalsy();
    });

    it("should display selected takeoff item's wbs assignment", () => {

      const takeoffItems: AddEstimateTakeoffItem[] = [];
      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.workBreakDownIds = {"1#3": '1011', "test1#2": '10112'};

      takeoffItem.isRowSelected = true;
      takeoffItem.id = '1';
      takeoffItems.push(takeoffItem);

      let element = document.createElement("div");
      element.id = component.attribute.wbsHierarchy.name + 'FilterText';
      document.body.append(element);
      spyOn(element, 'focus').and.callThrough();

      component.clickWbs(1);
      component.setSelectedTakeoffItems(takeoffItems);

      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.title.endsWith("WBS 11")).toBeTruthy();

      setupComponentSimpleThreeLevel();
      takeoffItems[0].workBreakDownIds = { ["3"]: "1" }

      component.clickWbs(0);
      component.clickWbs(0);
      component.clickWbs(1);

      component.setSelectedTakeoffItems(undefined);
    });

    it('should unselect wbs item and reset all state to top level when clicking index 0', () => {
      const takeoffItems: AddEstimateTakeoffItem[] = [];
      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.workBreakDownIds = {};
      takeoffItem.isRowSelected = true;
      takeoffItem.id = '1';
      takeoffItems.push(takeoffItem);

      component.setSelectedTakeoffItems(takeoffItems);

      let element = document.createElement("div");
      element.id = component.attribute.wbsHierarchy.name + 'FilterText';
      document.body.append(element);
      spyOn(element, 'focus').and.callThrough();
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);

      component.clickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(0);
      expect(component.filterText).toBe('');
      expect(component.breadcrumbs.length).toBe(0);
      expect(component.dropdownVisible).toBeTrue();
      expect(component.attribute.wbsItemsList.length).toBe(3);
    });

    it('should drill down and load sorted children when top-level wbs is selected', () => {
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.drilledWbsItems[0].code).toBe('W1');
      expect(component.attribute.wbsItemsList.length).toBe(2);
      expect(component.attribute.wbsItemsList[0].code).toBe('W11');
      expect(component.attribute.wbsItemsList[1].code).toBe('W12');
      expect(component.dropdownVisible).toBeTrue();
      expect(component.filterText).toBe('');
    });

    it('should select bottom level and hide dropdown when selecting last hierarchy level', () => {
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      expect(component.dropdownVisible).toBeFalse();
      expect(component.filterText).toBe('W11 WBS 11');
      expect(component.attribute.expanded).toBeFalse();
    });

    it('should stay at bottom level and update filterText when clicking a different bottom-level item', () => {
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.clickWbs(2);
      expect(component.attribute.drilledWbsItems[component.attribute.drilledWbsItems.length - 1].code).toBe("W12");
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      expect(component.filterText).toBe('W12 WBS 12');
    });

    it("should display selected takeoff item's (assembly) wbs assignment", () => {

      const takeoffItems: AddEstimateTakeoffItem[] = [];
      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.workBreakDownIds = {};

      takeoffItem.isRowSelected = true;
      takeoffItem.id = '1';
      takeoffItem.workBreakDownIds = {};
      takeoffItems.push(takeoffItem);

      component.setSelectedTakeoffItems(takeoffItems);
      component.clickWbs(0);

      component.clickWbs(1);
      component.clickWbs(2);
      expect(component.attribute.drilledWbsItems.length).toBe(2);

      component.setSelectedTakeoffItems(undefined);
    });
  });

  describe('clickBreadcrumb', () => {
    it('should reset drilled items and load top-level list when clicking first breadcrumb', () => {
      component.clickWbs(1); // drill into W1, adds breadcrumb
      expect(component.breadcrumbs.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2); // children of W1

      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickBreadcrumb(0);

      expect(component.breadcrumbs.length).toBe(0);
      expect(component.attribute.drilledWbsItems.length).toBe(0);
      expect(component.attribute.wbsItemsList.length).toBe(3); // back to all top-level items
      expect(component.filterText).toBe('');
      expect(component.dropdownVisible).toBeTrue();
    });

    it('should click second level breadcrumb in three level wbs', () => {
      setupComponentSimpleThreeLevel();

      component.clickWbs(1);
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(2);
      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickBreadcrumb(1);
      expect(component.breadcrumbs.length).toBe(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.filterText).toBe('');
      expect(component.dropdownVisible).toBeTrue();

      const takeoffItems: AddEstimateTakeoffItem[] = [];
      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.workBreakDownIds = { '1': 'wbs' };

      takeoffItem.isRowSelected = true;
      takeoffItem.id = '1';
      takeoffItems.push(takeoffItem);
      component.setSelectedTakeoffItems(takeoffItems);

      component.clickBreadcrumb(0);
      expect(component.breadcrumbs.length).toBe(0);
    });

    it('should click breadcrumb of a three level', () => {
      setupComponentSimpleThreeLevel();

      fixture.detectChanges();

      component.clickWbs(1);
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(2);
      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickBreadcrumb(1);
      expect(component.breadcrumbs.length).toBe(1);
    });
  });

  describe('clickTitle', () => {
    it('should expand and collapse attribute and emit respective events when title is clicked', () => {
      const expandSpy = spyOn(component.expandAttributeEvent, 'emit');
      const collapseSpy = spyOn(component.collapseAttributeEvent, 'emit');

      component.clickTitle();

      component.attribute.expanded = false;
      const elem = document.createElement('div');
      elem.id = 'attribute-container';
      document.body.append(elem);
      document.body.append('<div id="attribute-container"> <div id="attribute1"> </div></div>');
      fixture.detectChanges();

      component.clickTitle();
      expect(component.attribute.expanded).toBeTruthy();
      expect(expandSpy).toHaveBeenCalledWith(component.attribute.wbsHierarchy.id);
      component.clickTitle();
      expect(component.attribute.expanded).toBeFalsy();
      expect(collapseSpy).toHaveBeenCalled();
    });
  });

  describe('removeAttribute', () => {
    it('should emit removeAttributeEvent with hierarchy id and call preventDefault and stopPropagation when called', () => {
      let spy = spyOn(component.removeAttributeEvent, 'emit');
      let event = {
        preventDefault: jasmine.createSpy('preventDefault'),
        stopPropagation: jasmine.createSpy('stopPropagation')
      } as unknown as MouseEvent;
      component.removeAttribute(event);
      expect(spy).toHaveBeenCalledWith(component.attribute.wbsHierarchy.id);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('keyUpTrashcan', () => {
    it('should emit removeAttributeEvent when Enter or Space key is pressed but not for other keys', () => {
      const spy = spyOn(component.removeAttributeEvent, 'emit');

      const deleteEvent = { key: KeyboardEventKey.Delete } as KeyboardEvent;
      component.keyUpTrashcan(deleteEvent);
      expect(spy).not.toHaveBeenCalled();

      const spaceEvent = { key: KeyboardEventKey.Space } as KeyboardEvent;
      component.keyUpTrashcan(spaceEvent);
      expect(spy).toHaveBeenCalledWith(component.attribute.wbsHierarchy.id);

      const enterEvent = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      component.keyUpTrashcan(enterEvent);
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe('keyUpAttribute', () => {
    it('should toggle attribute expanded state when Enter or Space key is pressed', () => {
      let event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpAttribute(event);
      expect(component.attribute.expanded).toBeTruthy();

      event = { key: KeyboardEventKey.ArrowDown, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpAttribute(event);

      event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpAttribute(event);
      expect(component.attribute.expanded).toBeFalsy();

      component.attribute.expanded = true;
      component.keyUpAttribute(event);
      expect(component.attribute.expanded).toBeFalsy();
    });
  });

  describe('keyUpDropdownExpandCollapse', () => {
    it('should toggle dropdown visibility when Space or Enter key is pressed but not for other keys', () => {
      expect(component.dropdownVisible).toBeTrue();
      const deleteEvent = { key: KeyboardEventKey.Delete } as KeyboardEvent;
      component.keyUpDropdownExpandCollapse(deleteEvent);
      expect(component.dropdownVisible).toBeTrue();

      const spaceEvent = { key: KeyboardEventKey.Space } as KeyboardEvent;
      component.keyUpDropdownExpandCollapse(spaceEvent);
      expect(component.dropdownVisible).toBeFalse();

      component.keyUpDropdownExpandCollapse(spaceEvent);
      expect(component.dropdownVisible).toBeTrue();
    });
  });

  describe('onKeyUpTextEdit', () => {
    it('should keep dropdown visible when ArrowDown key is pressed and filter list on other non-navigation keys', () => {
      component.dropdownVisible = false;
      let event = { key: KeyboardEventKey.Shift, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.onKeyUpTextEdit(event);
      expect(component.dropdownVisible).toBeFalse();

      event = { key: KeyboardEventKey.ArrowDown, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.onKeyUpTextEdit(event);
      expect(component.dropdownVisible).toBeTrue();

      component.dropdownVisible = false;
      component.filterText = 'W1';
      event = { key: 'a', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.onKeyUpTextEdit(event);
      expect(component.dropdownVisible).toBeTrue();
      expect(component.attribute.wbsItemsList.length).toBe(1);
      expect(component.attribute.wbsItemsList[0].code).toBe('W1');
    });
  });

  describe('keyDownWbsList', () => {
    it('should handle keys in wbs list', () => {
      const eventDown = new KeyboardEvent("keydown", { key: KeyboardEventKey.ArrowDown });
      const eventUp = new KeyboardEvent("keydown", { key: KeyboardEventKey.ArrowUp });
      const eventEnter = new KeyboardEvent("keydown", { key: KeyboardEventKey.Enter });
      const eventSpace = new KeyboardEvent("keydown", { key: KeyboardEventKey.Space });

      component.keyDownWbsList({ key: KeyboardEventKey.Delete } as KeyboardEvent, 0);

      fixture.detectChanges();
      component.keyDownWbsList({ key: KeyboardEventKey.Delete } as KeyboardEvent, 0);
      component.keyDownWbsList(eventDown, 0); //focus on the first wbs of the first level
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);

      component.keyDownWbsList(eventDown, 0); //focus on the first wbs of the second level
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);

      component.keyDownWbsList(eventUp, 0); //focus on the unassiged
      component.keyDownWbsList(eventUp, 1); //focus on the unassiged
      component.keyDownWbsList(eventSpace, 0); //press space on unassigned
      expect(component.breadcrumbs.length).toBe(0);

    });
  });

  describe('keyDownBreadCrumb', () => {
    it('should handle keys in breadcrumb', () => {
      setupComponentSimpleThreeLevel();

      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      const eventSpace = { key: KeyboardEventKey.Space } as KeyboardEvent;

      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);

      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(2);

      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(2);

      component.keyDownBreadCrumb({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, 1);

      component.keyDownBreadCrumb(eventEnter, 1); //press enter on the second breadcrumb
      expect(component.breadcrumbs.length).toBe(1);

      component.keyDownBreadCrumb(eventSpace, 0); //press space on the first breadcrumb
      expect(component.breadcrumbs.length).toBe(0);
    });
  });

  describe('wbsItemUpdated', () => {
    it('should not rebuild breadcrumbs when wbsItem patch has no name or code change', () => {
      setupComponent();
      const wbsItem = component.attribute.wbsHierarchy.wbsTypes[0].wbsItems[0];
      const breadcrumb = new Breadcrumb();
      breadcrumb.wbsItem = wbsItem;
      breadcrumb.level = 0;
      breadcrumb.text = 'ORIGINAL TEXT';
      component.breadcrumbs = [breadcrumb];

      const update = { wbsItem, patch: new JsonPatch() };
      component.wbsItemUpdated(update);
      expect(component.breadcrumbs[0].text).toBe('ORIGINAL TEXT');
    });

    it('should rebuild breadcrumb texts when name patch is applied to wbsItem', () => {
      setupComponent();
      const wbsItem = component.attribute.wbsHierarchy.wbsTypes[0].wbsItems[0];
      const breadcrumb = new Breadcrumb();
      breadcrumb.wbsItem = wbsItem;
      breadcrumb.level = 0;
      breadcrumb.text = 'ORIGINAL TEXT';
      component.breadcrumbs = [breadcrumb];

      const update = { wbsItem, patch: new JsonPatch() };
      update.patch.replace('name', 'hello');
      component.wbsItemUpdated(update);
      expect(wbsItem.name).toBe('hello');
      expect(component.breadcrumbs[0].text).toBe('W1 hello');
    });
  });

  describe('wbsTypeOrHierachyNamedChanged', () => {
    it('should update hierarchy name when hierarchy id matches, update wbs type name when type id matches, and ignore unknown ids', () => {
      setupComponent();
      component.wbsTypeOrHierachyNamedChanged(component.attribute.wbsHierarchy.id, "new hierarchy name");
      expect(component.attribute.wbsHierarchy.name).toBe("new hierarchy name");

      const originalTypeName = component.attribute.wbsHierarchy.wbsTypes[0].name;
      component.wbsTypeOrHierachyNamedChanged("~abc~", "should not change");
      expect(component.attribute.wbsHierarchy.wbsTypes[0].name).toBe(originalTypeName);

      component.wbsTypeOrHierachyNamedChanged(component.attribute.wbsHierarchy.wbsTypes[0].id, "new type name");
      expect(component.attribute.wbsHierarchy.wbsTypes[0].name).toBe("new type name");
    });
  });

  describe('wbsItemNameOrCodeChanged', () => {
    it('should wbsItemNameOrCodeChanged', () => { // COVERAGE_ONLY
      setupComponent();
      let breadcrumb = new Breadcrumb();
      breadcrumb.wbsItem = new WbsItem();
      component.breadcrumbs = [breadcrumb];
      component.wbsItemNameOrCodeChanged(component.attribute.wbsHierarchy.wbsTypes[0].wbsItems[0]);
      component.wbsTypeOrHierachyNamedChanged("~abc~", "new name");
      component.wbsTypeOrHierachyNamedChanged(component.attribute.wbsHierarchy.wbsTypes[0].id, "new name");
    });
  });

  describe('findFirstCompletePath', () => {
    it('should return the complete path array when one exists and return undefined when no path exists', () => {
      setupComponentSimpleThreeLevel();

      const level1Wbs = component.allWbsItems.find(w => w.id === '1'); // W1
      const result = component.findFirstCompletePath(level1Wbs);
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
      expect(result[0].id).toBe('1'); // W1 (top)
      expect(result[2].id).toBe('3'); // W111 (bottom)

      // override to test no-path case
      const wbsHierarchy = new WbsHierarchy();
      const wbsType = new WbsType();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.wbsType = wbsType;
      wbsType.wbsItems = [wbs];
      wbsType.wbsHierarchy = wbsHierarchy;
      wbsHierarchy.wbsTypes = [wbsType];

      component.allWbsItems = [];

      expect(component.findFirstCompletePath(wbs)).toBeUndefined();
    });
  });


  afterAll(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });
});
