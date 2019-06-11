import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material"
import { TestHelper } from "../../../test/TestHelper"

import { FilterComponent, FilterSource } from "./filter-component"
import { FilterComboBoxComponent } from "./filter-combobox-component"
import { PrimaryButtonComponent } from '../buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from '../buttons/SecondaryButtonComponent';
import { CustomCheckBoxComponent } from '../checkbox/CustomCheckBoxComponent';

describe(FilterComponent.name, () => {
    let component: FilterComponent;
    let fixture: ComponentFixture<FilterComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule],
          declarations: [
            CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, 
            FilterComboBoxComponent, FilterComponent
          ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterComponent);
        component = fixture.componentInstance;
        // Let each case to detect changes since some need more set up
      });

    it("should create", ()=>{
      fixture.detectChanges();
      expect(component).toBeDefined()
    });

    it("should have required UI", ()=>{
      fixture.detectChanges();

      const data1 = new FilterSource();
      data1.source = [];
      data1.displayName = "Role";

      component.source = [data1];
      fixture.detectChanges();

      let helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds(["fcb0"]);

      let elem = helper.getById("fcb0-text");
      expect(elem).toBeDefined();
      expect(elem.innerText).toBe(data1.displayName);
    });

    it("can search", () => {
      // Further setup
      let entities: TestEntity[] = [
        {id: "1", firstname: "Daniel", lastname: "Weng"},
        {id: "2", firstname: "Ed", lastname: "Downs"},
        {id: "3", firstname: "Daniel", lastname: "Roberts"},
      ];

      component.recordSrc = entities;

      // Can search by first name
      let data1 = new FilterSource();
      data1.filterFunc = filterUsingInclude;
      // valueName must be firstname
      data1.valueName = data1.textName = data1.columnName = "firstname";
      data1.displayName = "First Name";
      // Can use first names instead
      data1.source = entities;

      component.source = [data1];
      component.selectedOptionsToFilter = [];

      // Check 1st filter: Daniel. Search should find 2
      let filter = data1.toFilterItem(data1.source[0]);
      // Don't forget this
      filter.checked = true;
      component.selectedOptionsToFilter.push({ filterItem: filter, columnName: data1.displayName });

      let step = 1;
      component.filterResult.subscribe((data: any[])=>{
        //console.log("data", step, data)
        if (step == 1)
          expect(data.length).toBe(2);
        else if (step == 5)
          expect(data.length).toBe(entities.length);
        else
          expect(data.length).toBe(1);
      });

      fixture.detectChanges();
      component.search();

      // Can search by last name
      let data2 = new FilterSource();
      data2.filterFunc = filterUsingInclude;
      // valueName must be lastname
      data2.valueName = data2.textName = data2.columnName = "lastname";
      data2.displayName = "Last Name";
      // Can use last names instead
      data2.source = entities;

      component.selectedOptionsToFilter.clear();
      component.source = [data2];
      
      // Check 2nd filter: Downs. Search should find 1
      filter = data2.toFilterItem(data2.source[1]);
      filter.checked = true;
      component.selectedOptionsToFilter.push({ filterItem: filter, columnName: data2.displayName });

      step = 2;
      fixture.detectChanges();
      component.search();

      // Can search by both: Daniel and Weng. Search should find 1
      component.source = [data1, data2];
      component.selectedOptionsToFilter.clear();

      filter = data1.toFilterItem(data1.source[2]);
      filter.checked = true;
      component.selectedOptionsToFilter.push({ filterItem: filter, columnName: data1.displayName });

      filter = data2.toFilterItem(data2.source[0]);
      filter.checked = true;
      component.selectedOptionsToFilter.push({ filterItem: filter, columnName: data2.displayName });

      step = 3;
      fixture.detectChanges();
      component.search();

      // clearFilters
      step = 4;
      // Clear first name. Should find 1 (Weng)
      component.clearFilters(data1.displayName);
      fixture.detectChanges();

      step = 5;
      // Clear last name. Should find all (3)
      component.clearFilters(data2.displayName);
      fixture.detectChanges();
    });

    function filterUsingInclude(item: any, columnName: string, filterColumnValues: any[]): boolean { 
      if (item[columnName]) {
        const prop = item[columnName];
        //console.log("filterUsingInclude", columnName, prop)
        return filterColumnValues.includes(prop.toString());
      }
      else {
        return false;
      }
    }
});

class TestEntity {
  id: string;
  firstname: string;
  lastname: string;
}