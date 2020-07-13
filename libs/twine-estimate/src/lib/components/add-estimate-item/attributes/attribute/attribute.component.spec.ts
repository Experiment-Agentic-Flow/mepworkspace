import { AttributeComponent } from "./attribute.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Attribute } from "../models/attribute";
import { WbsTypeDto, WbsDto, ItemDto } from "@hcworkspace/twine-persist";
import { FormsModule } from "@angular/forms";
import { AddEstimateTakeOffItem } from "libs/twine-estimate/src/lib/models/estimate-model";

describe('AttributeComponent', () => {
    let component: AttributeComponent;
    let fixture: ComponentFixture<AttributeComponent>;

    function setupComponent() {
      //takeoff items
      component.takeoffItems = [];
      let item = new AddEstimateTakeOffItem();
      item.workBreakDownIds = {};
      component.takeoffItems.push(item);
      item = new AddEstimateTakeOffItem();
      item.workBreakDownIds = {};
      component.takeoffItems.push(item);

      //parent wbs type
      let wbsType = new WbsTypeDto();
      wbsType.id = '1';
      wbsType.name = "test1";
  
      //child wbs type
      let wbsType2 = new WbsTypeDto();
      wbsType2.id = '2';
      wbsType2.name = "test2";
      wbsType2.parentWorkBreakDownTypeId = '1';

      //child wbs type
      let wbsType3 = new WbsTypeDto();
      wbsType3.id = '3';
      wbsType3.name = "test3";
      wbsType3.parentWorkBreakDownTypeId = '2';
  
      //all wbs types
      let allWbsTypes: WbsTypeDto[] = [];
      allWbsTypes.push(wbsType);
      allWbsTypes.push(wbsType2);
      allWbsTypes.push(wbsType3);

      //set up the wbses
      component.allWbsDtos = [];
      let wbs = new WbsDto();
      wbs.id = "1";
      wbs.code = "W1";
      wbs.name = "WBS 1";
      wbs.workBreakDownTypeId = "2";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "2";
      wbs.code = "W2";
      wbs.name = "WBS 2";
      wbs.workBreakDownTypeId = "2";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "3";
      wbs.code = "W3";
      wbs.name = "WBS 3";
      wbs.workBreakDownTypeId = "2";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "4";
      wbs.code = "W11";
      wbs.name = "WBS 11";
      wbs.parentWorkBreakDownId = "1";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "5";
      wbs.code = "W12";
      wbs.name = "WBS 12";
      wbs.parentWorkBreakDownId = "1";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "6";
      wbs.code = "W21";
      wbs.name = "WBS 21";
      wbs.parentWorkBreakDownId = "2";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "7";
      wbs.code = "W22";
      wbs.name = "WBS 22";
      wbs.parentWorkBreakDownId = "2";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "8";
      wbs.code = "W31";
      wbs.name = "WBS 31";
      wbs.parentWorkBreakDownId = "3";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "9";
      wbs.code = "W32";
      wbs.name = "WBS 32";
      wbs.parentWorkBreakDownId = "3";
      wbs.workBreakDownTypeId = "3";
      component.allWbsDtos.push(wbs);

      //set up the attribute
      component.attribute = new Attribute(wbsType, allWbsTypes, component.allWbsDtos);
    }

    function setupComponentSimpleThreeLevel() {
      //takeoff items
      component.takeoffItems = [];
      let item = new AddEstimateTakeOffItem();
      item.workBreakDownIds = {};
      component.takeoffItems.push(item);
      item = new AddEstimateTakeOffItem();
      item.workBreakDownIds = {};
      component.takeoffItems.push(item);

      //parent wbs type
      let wbsType1 = new WbsTypeDto();
      wbsType1.id = '1';
      wbsType1.name = "testtype";
  
      //level1
      let wbsType2 = new WbsTypeDto();
      wbsType2.id = '2';
      wbsType2.name = "level1";
      wbsType2.parentWorkBreakDownTypeId = '1';

      //level2
      let wbsType3 = new WbsTypeDto();
      wbsType3.id = '3';
      wbsType3.name = "level2";
      wbsType3.parentWorkBreakDownTypeId = '2';

      //level3
      let wbsType4 = new WbsTypeDto();
      wbsType4.id = '4';
      wbsType4.name = "level3";
      wbsType4.parentWorkBreakDownTypeId = '3';
  
      //all wbs types
      let allWbsTypes: WbsTypeDto[] = [];
      allWbsTypes.push(wbsType1);
      allWbsTypes.push(wbsType2);
      allWbsTypes.push(wbsType3);
      allWbsTypes.push(wbsType4);

      //set up the wbses
      component.allWbsDtos = [];
      let wbs = new WbsDto();
      wbs.id = "1";
      wbs.code = "W1";
      wbs.name = "WBS 1";
      wbs.workBreakDownTypeId = "2";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "2";
      wbs.code = "W11";
      wbs.name = "WBS 11";
      wbs.workBreakDownTypeId = "3";
      wbs.parentWorkBreakDownId = "1";
      component.allWbsDtos.push(wbs);

      wbs = new WbsDto();
      wbs.id = "3";
      wbs.code = "W111";
      wbs.name = "WBS 111";
      wbs.workBreakDownTypeId = "4";
      wbs.parentWorkBreakDownId = "2";
      component.allWbsDtos.push(wbs);

      //set up the attribute
      component.attribute = new Attribute(wbsType1, allWbsTypes, component.allWbsDtos);
    }
    
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [FormsModule],
        declarations: [AttributeComponent]
      }).compileComponents();

      fixture = TestBed.createComponent(AttributeComponent);
      component = fixture.componentInstance;

      setupComponent();

      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should get title', () => {
      expect(component.title == "test1").toBeTruthy();

      //click your heels together three times and say 'there's no place like home'
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.title == "test1: > W11 WBS 11").toBeTruthy();

      component.clickWbs(1);
      expect(component.title == "test1: > W11 WBS 11").toBeTruthy();

      component.clickWbs(2);
      expect(component.title == "test1: > W12 WBS 12").toBeTruthy();
    });

    it('should get breadcrumb', () => {
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(1);
    });

    it('should filter the list', () => {
      expect(component.attribute.wbsItemsList.length).toBe(3);

      component.filterText = "W1";
      component.onKeyUpTextEdit(null);
      expect(component.attribute.drilledWbsItems).toBeTruthy();
      expect(component.attribute.wbsItemsList.length).toBe(1);

      component.doFilterList("W");
      expect(component.attribute.wbsItemsList.length).toBe(3);
    });

    it('should have wbs items', () => {
      expect(component.attribute.wbsItemsList.length).toBe(3);
    });

    it('should have no wbs selected initially', () => {
      expect(component.attribute.drilledWbsItems.length).toBe(0);
    });

    it('should select wbs item', () => {
      component.selectedTakeOffItemIndex = 0;

      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.title.endsWith("WBS 11")).toBeTruthy();
    });

    it('should display selected takeoff item\'s wbs assignment', () => {
      component.selectedTakeOffItemIndex = 0;

      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.title.endsWith("WBS 11")).toBeTruthy();

      component.selectedTakeOffItemIndex = 1;
      expect(component.attribute.drilledWbsItems.length).toBe(0);

      component.selectedTakeOffItemIndex = 0;
      expect(component.attribute.drilledWbsItems.length).toBe(2);
    });


    it('should unselect (unassign) wbs item', () => {
      component.selectedTakeOffItemIndex = 0;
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

    it('should click breadcrumb', () => {
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(1);
      component.clickBreadcrumb(0);
      expect(component.breadcrumbs.length).toBe(0);
    });

    it('should click second level breadcrumb in three level wbs', () => {
      setupComponentSimpleThreeLevel();

      component.clickWbs(1);
      component.clickWbs(1);
      component.clickWbs(1);
      expect(component.breadcrumbs.length).toBe(2);
      component.clickBreadcrumb(1);
      expect(component.breadcrumbs.length).toBe(1);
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

      component.clickBreadcrumb(1);
      expect(component.breadcrumbs.length).toBe(1);
    });

    it('should handle keys in wbs list', () => {
      let eventDown = new KeyboardEvent("keydown", { code: "ArrowDown"});
      let eventUp = new KeyboardEvent("keydown", { code: "ArrowUp"});
      let eventEnter = new KeyboardEvent("keydown", { code: "Enter"});
      let eventSpace = new KeyboardEvent("keydown", { code: "Space"});
      
      component.keyDownWbsList(eventDown, 0); //focus on the first wbs of the first level
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);
      
      component.keyDownWbsList(eventDown, 0); //focus on the first wbs of the second level
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);
      
      component.keyDownWbsList(eventUp, 1); //focus on the unassiged
      component.keyDownWbsList(eventSpace, 0); //press space on unassigned
      expect(component.breadcrumbs.length).toBe(0);

    });

    it('should handle keys in breadcrumb', () => {
      setupComponentSimpleThreeLevel();

      let eventEnter = new KeyboardEvent("keydown", { code: "Enter"});
      let eventSpace = new KeyboardEvent("keydown", { code: "Space"});
      
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(1);
      
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(2);
      
      component.keyDownWbsList(eventEnter, 1); //press enter on first wbs
      expect(component.breadcrumbs.length).toBe(2);
      
      component.keyDownBreadCrumb(eventEnter, 1); //press enter on the second breadcrumb
      expect(component.breadcrumbs.length).toBe(1);
      
      component.keyDownBreadCrumb(eventSpace, 0); //press space on the first breadcrumb
      expect(component.breadcrumbs.length).toBe(0);
    });

    afterAll(() => {
      TestBed.resetTestingModule();
    });
});