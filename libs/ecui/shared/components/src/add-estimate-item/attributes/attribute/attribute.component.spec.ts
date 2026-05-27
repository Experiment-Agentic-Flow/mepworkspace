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
    it('should get title', () => {
      expect(component.title === "test1").toBeTruthy();

      //click your heels together three times and say 'there's no place like home'
      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.title === "test1: > W11 WBS 11").toBeTruthy();

      component.clickWbs(1);
      expect(component.title === "test1: > W11 WBS 11").toBeTruthy();

      component.clickWbs(2);
      expect(component.title === "test1: > W12 WBS 12").toBeTruthy();
    });
  });

  describe('codeAndNameText', () => {
    it('should codeAndNameText', () => {
      expect(component.codeAndNameText("a", "b")).toBe("a b");
      expect(component.codeAndNameText("", "b")).toBe("b");
      expect(component.codeAndNameText("a", "")).toBe("a");
    });
  });

  describe('doFilterList', () => {
    it('should filter the list', () => {
      expect(component.attribute.wbsItemsList.length).toBe(3);

      component.filterText = "W1";
      component.onKeyUpTextEdit(null);
      expect(component.attribute.drilledWbsItems).toBeTruthy();
      expect(component.attribute.wbsItemsList.length).toBe(1);

      setupComponentSimpleThreeLevel();
      component.doFilterList("W");
      expect(component.attribute.wbsItemsList.length).toBe(1);
    });
  });

  describe('clickWbs', () => {
    it('should get breadcrumb', () => {
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(1);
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

    it('should unselect (unassign) wbs item', () => {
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
    });

    it('should drill down', () => {
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
    });

    it('should select bottom level', () => {
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
    });

    it('should stay at bottom level when click again', () => {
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
    it('should click breadcrumb', () => {

      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(1);
      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickBreadcrumb(1);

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

    it('should click second level breadcrumb in three level wbs', () => {
      setupComponentSimpleThreeLevel();

      component.clickWbs(1);
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(2);
      component.wbsAttributeDropdown = { nativeElement: document.createElement('input') } as ElementRef;
      component.clickBreadcrumb(1);
      expect(component.breadcrumbs.length).toBe(1);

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
    it('should expand and collapse', () => {
      component.clickTitle();

      component.attribute.expanded = false;
      const elem = document.createElement('div');
      elem.id = 'attribute-container';
      document.body.append(elem);
      document.body.append('<div id="attribute-container"> <div id="attribute1"> </div></div>');
      fixture.detectChanges();

      component.clickTitle();
      expect(component.attribute.expanded).toBeTruthy();
      component.clickTitle();
      expect(component.attribute.expanded).toBeFalsy();
    });
  });

  describe('removeAttribute', () => {
    it('on remove Attribute', () => {
      let spy = spyOn(component.removeAttributeEvent, 'emit');
      let event = { preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent;
      component.removeAttribute(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('keyUpTrashcan', () => {
    it('should remove attribute', () => {
      let event = { key: KeyboardEventKey.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpTrashcan(event);

      event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpTrashcan(event);
      expect(component.attribute.expanded).toBeFalsy();
    });
  });

  describe('keyUpAttribute', () => {
    it('should keyboard expand collapse', () => {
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
    it('should keyboard dropdown', () => {
      expect(component.dropdownVisible).toBeTruthy();
      let event = { key: KeyboardEventKey.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpDropdownExpandCollapse(event);

      event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.keyUpDropdownExpandCollapse(event);
      expect(component.dropdownVisible).toBeFalsy();
    });
  });

  describe('onKeyUpTextEdit', () => {
    it('should arrowdown expand', () => {
      let event = { key: KeyboardEventKey.Shift, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.onKeyUpTextEdit(event);

      event = { key: KeyboardEventKey.ArrowDown, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
      component.onKeyUpTextEdit(event);
      expect(component.dropdownVisible).toBeTruthy();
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
    it('should wbsItemUpdated', () => {
      setupComponent();
      let update = {wbsItem: component.attribute.wbsHierarchy.wbsTypes[0].wbsItems[0], patch: new JsonPatch() };
      let spy = spyOn(component, "wbsItemNameOrCodeChanged");
      component.wbsItemUpdated(update);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should wbsItemUpdated 2', () => {
      setupComponent();
      let update = {wbsItem: component.attribute.wbsHierarchy.wbsTypes[0].wbsItems[0], patch: new JsonPatch() };
      let spy = spyOn(component, "wbsItemNameOrCodeChanged");
      update.patch.replace("name", "hello");
      component.wbsItemUpdated(update);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('wbsTypeOrHierachyNamedChanged', () => {
    it('should wbsTypeOrHierachyNamedChanged', () => {
      setupComponent();
      component.wbsTypeOrHierachyNamedChanged(component.attribute.wbsHierarchy.id, "new name");
      component.wbsTypeOrHierachyNamedChanged("~abc~", "new name");
      component.wbsTypeOrHierachyNamedChanged(component.attribute.wbsHierarchy.wbsTypes[0].id, "new name");
      expect(component.attribute.wbsHierarchy.name).toBe("new name");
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
    it('should find First Complete Path', () => {
      setupComponentSimpleThreeLevel();
      const wbsHierarchy = new WbsHierarchy();
      const wbsType = new WbsType();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.wbsType = wbsType;
      wbsType.wbsItems = [wbs];
      wbsType.wbsHierarchy = wbsHierarchy;
      wbsHierarchy.wbsTypes = [wbsType];

      //wbs.workBreakDownTypeId = '1';
      component.allWbsItems = [];

      expect(component.findFirstCompletePath(wbs)).toBeUndefined();
    });
  });


  afterAll(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });
});
