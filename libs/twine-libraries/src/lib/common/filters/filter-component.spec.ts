import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "../../../test/TestHelper"

import { FilterComponent } from "./filter-component"
import { FilterSource } from "./filter-source"
import { FilterComboBoxComponent } from "./filter-combobox-component"
import { PrimaryButtonComponent } from '../buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from '../buttons/SecondaryButtonComponent';
import { CustomCheckBoxComponent } from '../checkbox/CustomCheckBoxComponent';
import { ComboBoxComponent } from '../combobox/ComboBoxComponent';
import { FilterConditionComponent } from './filter-condition-component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe(FilterComponent.name, () => {
    let component: FilterComponent;
    let fixture: ComponentFixture<FilterComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
          declarations: [
            CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, ComboBoxComponent,
            FilterComboBoxComponent, FilterComponent, FilterConditionComponent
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

      const data1 = new FilterSource("role", "Role");
      data1.source = [];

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
      let data1 = new FilterSource("firstname", "First Name");
      data1.filterFunc = filterUsingInclude;
      // valueName must be firstname
      data1.valueName = data1.textName = data1.columnName;
      data1.displayName = "First Name";
      // Can use first names instead
      data1.source = entities;

      component.source = [data1];
      component.selectedOptionsToFilter = [];
      fixture.detectChanges();

      // All boxes should be checked
      expect(component.selectedOptionsToFilter.length).toBe(entities.length);

      let helper = new TestHelper(fixture.debugElement);
      let elem = helper.getByClassName("userCountNumber");
      expect(elem).toBeDefined();

      component.filterResult.subscribe((data: TestEntity[]) => expect(data.length).toBe(entities.length));

      component.search();
      fixture.detectChanges();

      component.clearFilters("firstname");
      fixture.detectChanges();
      expect(component.selectedOptionsToFilter.length).toBe(entities.length);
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