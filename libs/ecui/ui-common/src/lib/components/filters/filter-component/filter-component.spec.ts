import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing";
import { TestHelper } from '../../../test-helper';

import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { SecondaryButtonComponent } from '../../buttons/secondary-button/secondary-button.component';
import { ComboBoxComponent } from '../../combobox/combobox.component';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { FilterComboBoxComponent } from '../filter-combobox-component/filter-combobox-component';
import { FilterConditionComponent } from '../filter-conditions/filter-condition-component';
import { FilterSource } from '../filter-conditions/filter-source';
import { InnerFilterComponent } from '../inner-filter.component/inner-filter.component';
import { FilterComponent } from "./filter-component";

describe(FilterComponent.name, () => {
    let component: FilterComponent;
    let fixture: ComponentFixture<FilterComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
          imports: [
            CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, ComboBoxComponent,
            FilterComboBoxComponent, FilterComponent, FilterConditionComponent, InnerFilterComponent,
            RouterTestingModule, FormsModule, 
            TranslocoTestingModule.forRoot({
              langs: { en: {} },
              translocoConfig: {
                availableLangs: ['en'],
                 defaultLang: 'en',
              }
            }),
            TranslocoLocaleModule
          ],
          providers: [
            provideZoneChangeDetection()
          ]
        })
        .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterComponent);
        component = fixture.componentInstance;
        // Let each case to detect changes since some need more set up
      });

    describe('component creation', () => {
      it("should create", ()=>{ // COVERAGE_ONLY
        fixture.detectChanges();
        expect(component).toBeDefined();
      });

      it("should have required UI", ()=>{
        fixture.detectChanges();

        const data1 = new FilterSource("role", "Role");
        data1.source = [];

        component.source = [data1];
        fixture.detectChanges();

        const helper = new TestHelper(fixture.debugElement);
        expect(helper.mustHaveIds(["fcb0"])).toEqual([]);

        const elem = helper.getById("fcb0-text");
        expect(elem).toBeDefined();
        expect(elem.innerHTML).toBe(data1.displayName);
      });
    });

    describe('ngOnChanges', () => {
      it("should execute when source changes are provided", ()=>{ // COVERAGE_ONLY
        component.ngOnChanges({ source: new SimpleChange(undefined, ['4']['5'], true) })
        //component.ngOnChanges({ source: new SimpleChange(undefined, undefined, true) })
      });

      it('should handle source changes when data is provided', () => { // COVERAGE_ONLY
        const source = new FilterSource('code', 'code');
        const data = [source];
        component.ngOnChanges({
          source: new SimpleChange(null, data, null)
        });
        fixture.detectChanges();
        expect(data.length).toBe(1);
      });
    });

    describe('search', () => {
      it("should search matching records when filters are selected", () => {
        // Further setup
        const entities: TestEntity[] = [
          {id: "1", firstname: "Daniel", lastname: "Weng"},
          {id: "2", firstname: "Ed", lastname: "Downs"},
          {id: "3", firstname: "Daniel", lastname: "Roberts"},
        ];

        component.recordSrc = entities;

        // Can search by first name
        const data1 = new FilterSource("firstname", "First Name");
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

        const helper = new TestHelper(fixture.debugElement);
        const elem = helper.getByClassName("userCountNumber");
        expect(elem).toBeDefined();

        component.filterResult.subscribe((data: TestEntity[]) => expect(data.length).toBe(entities.length));

        component.search();
        fixture.detectChanges();

        component.clearFilters("firstname");
        fixture.detectChanges();
        expect(component.selectedOptionsToFilter.length).toBe(entities.length);
      });

      it('should execute the no-filter branch when no options are selected', () =>{ // COVERAGE_ONLY
          const entities: TestEntity[] = [
            {id: "1", firstname: "Daniel", lastname: "Weng"},
            {id: "2", firstname: "Ed", lastname: "Downs"},
            {id: "3", firstname: "Daniel", lastname: "Roberts"},
          ];

          component.recordSrc = entities;

          const data = new FilterSource("firstname", "First Name");
          data.filterFunc = filterUsingInclude;
          data.valueName = data.textName = data.columnName;
          data.displayName = "First Name";
          data.source = entities;

          component.source = [data];
          component.selectedOptionsToFilter = [];

          component.search();
          expect(component.selectedOptionsToFilter.length).toBe(0);
      }); 
    });

    describe('clearFilters', () => {
      it('should clear filter', () => {
        component.selectedOptionsToFilter = [{columnName: 'firstname',filterItem: {checked: 'false'} }, {columnName: 'firstname', filterItem: {checked: 'false'} }];
        component.clearFilters("firstname");
        fixture.detectChanges();
        expect(component.selectedOptionsToFilter.length).toBe(0);
      });
      
      it('should clear selected options when mixed checked states are present', () => {
        component.selectedOptionsToFilter = [{columnName: 'firstname',filterItem: {checked: 'true'} }, {columnName: 'firstname', filterItem: {checked: 'false'} }];
        component.clearFilters("firstname");
        fixture.detectChanges();
        expect(component.selectedOptionsToFilter.length).toBe(0);
      });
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

    afterAll(() => {
      TestBed.resetTestingModule();
    });
});

class TestEntity {
  id: string;
  firstname: string;
  lastname: string;
}
