import { AttributeComponent } from "./attribute.component";
import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { Attribute } from "../models/attribute";
import { WbsTypeDto, WbsDto, WbsService } from "@hcworkspace/twine-persist";

describe('AttributeComponent', () => {
    let component: AttributeComponent;
    let fixture: ComponentFixture<AttributeComponent>;

    function setupComponent() {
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
    
    beforeEach(() => {
      TestBed.configureTestingModule({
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
      console.log("title:", component.title);
      expect(component.title.startsWith("test1")).toBeTruthy();
    });

    it('should get breadcrumb', () => {
      expect(component.breadcrumb).toBeTruthy();
    });

    it('should filter the list', () => {
      let event = new KeyboardEvent('keydown', { key: 'KeyA', code: 'A' });
      component.onKeyUpTextEdit(event);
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
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.title.endsWith("WBS 1")).toBeTruthy();
    });

    it('should unselect (unassign) wbs item', () => {
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      component.onClickWbs(-1);
      expect(component.attribute.drilledWbsItems.length).toBe(0);
    });

    it('should drill down', () => {
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
    });

    it('should select bottom level', () => {
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
    });

    it('should stay at bottom level when click again', () => {
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(1);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.onClickWbs(0);
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
      component.onClickWbs(1);
      expect(component.attribute.drilledWbsItems[component.attribute.drilledWbsItems.length - 1].code).toBe("W12");
      expect(component.attribute.drilledWbsItems.length).toBe(2);
      expect(component.attribute.wbsItemsList.length).toBe(2);
    });
});