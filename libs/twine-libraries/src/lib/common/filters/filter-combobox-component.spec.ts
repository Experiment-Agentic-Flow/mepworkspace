import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "../../../test/TestHelper"

import { ComboBoxComponent } from '../combobox/ComboBoxComponent';
import { FilterComboBoxComponent } from "./filter-combobox-component"
import { PrimaryButtonComponent } from '../buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from '../buttons/SecondaryButtonComponent';
import { CustomCheckBoxComponent } from '../checkbox/CustomCheckBoxComponent';
import { FilterConditionComponent } from './filter-condition-component';
import { FilterSource, FilterItem } from './filter-source';
import { NoneCondition } from "./filter-conditions"
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';
import { filter } from 'rxjs/operators';

describe(FilterComboBoxComponent.name, () => {
    let component: FilterComboBoxComponent;
    let fixture: ComponentFixture<FilterComboBoxComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
          declarations: [
              CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, ComboBoxComponent, 
              FilterComboBoxComponent, FilterConditionComponent
            ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterComboBoxComponent);
        component = fixture.componentInstance;
        component.id = "fcb";
        component.filterSource = new FilterSource("role", "Role");
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];

        component.filterSource.initDisplaySource();
        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.source.length);
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.foundItems.length);
    });

    it("should have required UI", ()=>{
      let helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds([component.id, `${component.id}-text`, "ok-button", "cancel-button", "byvalue", "select-all", "clear", `${component.id}-value-input`]);
      helper.cantHaveIds(["bycondition"]);

      for (let i = 0; i < component.filterSource.source.length; i++){
        helper.mustHaveIds([`${component.id}-filter${i}-ccb`]);

        let elem = helper.getById(`${component.id}-filter${i}-text`);
        expect(elem).toBeDefined();
        expect(elem.innerText).toBe(component.filterSource.source[i].name);
      }

      component.onExpandCollapseClick();
      fixture.detectChanges();
      helper.cantHaveIds(["select-all", "clear", "value-input"]);
    });

    it("can select all and deselect some", () => {
      component.selectAll();
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length);

      component.filterChecked(component.filterSource.dispalySource[0]);
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length - 1);

      component.clearFilterOption();
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(0);
    });

    it("can open drop down and close it", ()=>{
      component.openDropDown();
      fixture.detectChanges();

      const spy = spyOn(component.searchFilter, 'emit').and.callThrough();
      component.filterData();
      expect(spy).toHaveBeenCalled();
    });

    it("can find items", () => {
      component.input = "A";
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(2);

      component.input = "";
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(3);

      let helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds["clearsearch"];

      component.clearSearch();
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(component.filterSource.source.length);
      helper.cantHaveIds["clearsearch"];

      component.input = "X";
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(0);
    });

    it("can work with filter by condition", () => {
      component.filterSource.useCondition = true;
      component.filterSource.condition = new NoneCondition();
      component.showFilterCondition = false;
      fixture.detectChanges();

      let helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds(["bycondition", `${component.id}-conds`]);
    });

    it("can check onKeyDownValue", () => {
      const spy = spyOn(component, 'onExpandCollapseClick');
        component.onKeyDownValue({ keyCode: Key.Space } as KeyboardEvent);
        expect(spy).toHaveBeenCalled();
    
        component.onKeyDownValue({ keyCode: Key.Enter } as KeyboardEvent);
        fixture.detectChanges();
        expect(spy).toHaveBeenCalled();

        const spy1 = spyOn(component, 'selectAll');
        component.onKeyDownSelectAll({ keyCode: Key.Space } as KeyboardEvent);
        expect(spy1).toHaveBeenCalled();
    
        component.onKeyDownSelectAll({ keyCode: Key.Enter } as KeyboardEvent);
        fixture.detectChanges();
        expect(spy1).toHaveBeenCalled();
    });

    it("can check onKeyDownValueElse", () => {
      const spy = spyOn(component, 'onExpandCollapseClick');
        component.onKeyDownValue({ keyCode: Key.F1 } as KeyboardEvent);
        expect(spy).not.toHaveBeenCalled();
    
        

        const spy1 = spyOn(component, 'selectAll');
        component.onKeyDownSelectAll({ keyCode: Key.F1 } as KeyboardEvent);
        expect(spy1).not.toHaveBeenCalled();
    
     
    });

    it("can check onKeyDownClear", () => {
      const spy = spyOn(component, 'clearFilterOption');
        component.onKeyDownClear({ keyCode: Key.Space } as KeyboardEvent);
        expect(spy).toHaveBeenCalled();
    
        component.onKeyDownClear({ keyCode: Key.Enter } as KeyboardEvent);
        fixture.detectChanges();
        expect(spy).toHaveBeenCalled();

        // component.onKeyDownSelectAll({ keyCode: Key.Tab } as KeyboardEvent);
        // fixture.detectChanges();
        // expect(spy).not.toHaveBeenCalled();
    });

    it("can check onKeyDownClear1", () => {
      const spy = spyOn(component, 'clearFilterOption');
        component.onKeyDownClear({ keyCode: Key.F1 } as KeyboardEvent);
        expect(spy).not.toHaveBeenCalled();
    

    });

    it("can check onKeyDownCond", () => {
      //const spy = spyOn(component, 'toggleCondition');
        component.onKeyDownCond({ keyCode: Key.Space } as KeyboardEvent);
        expect(component.toggleCondition).toBeTruthy();
    
        component.onKeyDownCond({ keyCode: Key.Enter } as KeyboardEvent,);
        fixture.detectChanges();
        expect(component.toggleCondition).toBeTruthy();
    });

    it("can check onKeyDownCond1", () => {
        const spy = spyOn(component, 'toggleCondition');
        component.onKeyDownCond({ keyCode: Key.F1 } as KeyboardEvent);
        expect(spy).not.toHaveBeenCalled();
    });

    it("can check onKeyUpFilterChecked", () => {
      //const spy = spyOn(component, 'toggleCondition');
        component.onKeyUpFilterChecked({ keyCode: Key.Space } as KeyboardEvent, filter as unknown as FilterItem);
        expect(component.filterChecked).toBeTruthy();
    
        component.onKeyUpFilterChecked({ keyCode: Key.Enter } as KeyboardEvent, filter as unknown as FilterItem);
        fixture.detectChanges();
        expect(component.filterChecked).toBeTruthy();
    });

    it("can check onKeyUpFilterChecked3", () => {
      const spy = spyOn(component, 'toggleCondition');
        component.onKeyUpFilterChecked({ keyCode: Key.F1 } as KeyboardEvent, filter as unknown as FilterItem);
        expect(spy).not.toHaveBeenCalled();
    });

    it("can check onKeyUpFilterChecked1", () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as unknown as MouseEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onClick(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    });

    it("can check onKeyUpFilterChecked2", () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as unknown as MouseEvent;
    spyOn(event, 'stopPropagation');
    component.onClickEvent(event);
    expect(event.stopPropagation).toHaveBeenCalled();
    });

    // it("should check on combo changed", () => {
    //   let selected = {id: '1' , name: 'filter'};
    //   component.onComboChanged(selected);
    //   fixture.detectChanges();
  

    // });

    it('should check click1', () => { 
      let spy = spyOn(component.clearFilter , 'emit'); 
      component.cancelFilter(); 
      fixture.detectChanges(); 
      expect(spy).toHaveBeenCalledWith(component.filterSource.displayName); 
    }); 

    it('should check click2', () => { 
      component.setClearAndFocus(); 
      fixture.detectChanges(); 
      expect(component.clearSearch).toBeTruthy(); 
    }); 


   

    // Auto test will cover user interaction
});