import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material"
import { TestHelper } from "../../../test/TestHelper"

import { ComboBoxComponent } from '../combobox/ComboBoxComponent';
import { FilterComboBoxComponent } from "./filter-combobox-component"
import { PrimaryButtonComponent } from '../buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from '../buttons/SecondaryButtonComponent';
import { CustomCheckBoxComponent } from '../checkbox/CustomCheckBoxComponent';
import { FilterConditionComponent } from './filter-condition-component';
import { FilterSource } from './filter-source';
import { NoneCondition } from "./filter-conditions"

describe(FilterComboBoxComponent.name, () => {
    let component: FilterComboBoxComponent;
    let fixture: ComponentFixture<FilterComboBoxComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule],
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
        component.filterSource = new FilterSource();
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];
        component.filterSource.displayName = "Role";
        component.filterSource.columnName = "role";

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
      helper.mustHaveIds([component.id, `${component.id}-text`, "ok-button", "cancel-button", "byvalue", "select-all", "clear", "value-input"]);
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
      expect(component.hideFilter).toBeTruthy();

      component.cancelFilter();
      fixture.detectChanges();
      expect(component.hideFilter).toBeFalsy();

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

    // Auto test will cover user interaction
});