import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing";
import { TestHelper } from '../../../test-helper';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { SecondaryButtonComponent } from '../../buttons/secondary-button/secondary-button.component';
import { ComboBoxComponent } from '../../combobox/combobox.component';
import { KeyboardEventKey } from '../../common/keyboard';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { FilterConditionComponent } from '../filter-conditions/filter-condition-component';
import { FilterItem, FilterSource } from '../filter-conditions/filter-source';
import { InnerFilterComponent } from '../inner-filter.component/inner-filter.component';
import { FilterComboBoxComponent } from "./filter-combobox-component";

describe(FilterComboBoxComponent.name, () => {
    let component: FilterComboBoxComponent;
    let fixture: ComponentFixture<FilterComboBoxComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
          imports: [
            CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, ComboBoxComponent,
            FilterComboBoxComponent, FilterConditionComponent, InnerFilterComponent,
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
        fixture = TestBed.createComponent(FilterComboBoxComponent);
        component = fixture.componentInstance;
        component.id = "fcb";
        component.filterSource = new FilterSource("role", "Role");
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];

        component.filterSource.initDisplaySource();
        fixture.detectChanges();
      });

    describe('component creation', () => {
      it("should create", () => {
          expect(component).toBeDefined()
          expect(component.filterSource.dispalySource.length).toBe(component.filterSource.source.length);
          expect(component.filterSource.dispalySource.length).toBe(component.filterSource.foundItems.length);
      });

      it("should have required UI", () => {
        const helper = new TestHelper(fixture.debugElement);
        expect(helper.mustHaveIds([component.id, `${component.id}-text`, "ok-button", "cancel-button", "byvalue", "select-all", "clear", `${component.id}-value-input`])).toEqual([]);
        expect(helper.cantHaveIds(["bycondition"])).toEqual([]);

        for (let i = 0; i < component.filterSource.source.length; i++){
          expect(helper.mustHaveIds([`${component.id}-filter${i}-ccb`])).toEqual([]);

          const elem = helper.getById(`${component.id}-filter${i}-text`);
          expect(elem).toBeDefined();
          expect(elem.innerHTML).toBe(component.filterSource.source[i].name);
        }

      });
    });

    describe('filterData', () => {
      it("can open drop down and close it", () => {
        component.filterSource = new FilterSource("role", "Role");
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];
        const item = new FilterItem()
        item.found = true;
        item.checked = true;
        item.value = 'value';
        const item1 = new FilterItem()
        item1.found = true;
        item1.checked = true;
        item1.value = 'values';
        component.filterSource.dispalySource = [item,item1];
        component.id ="fcb"

        component.openDropDown();
        fixture.detectChanges();

        const spy = jest.spyOn(component.searchFilter, 'emit');
        component.filterData();
        expect(spy).toHaveBeenCalled();
        item.checked = false;
        
        component.filterData();

        component.openDropDown();
        expect(component.filterSource).toBeDefined();
        expect(component.isActiveState).toBe(true);
      });
    });

    describe('openDropDown', () => {
      it("else part for open drop down and close", () => {
        component.filterSource = new FilterSource("role", "Role");
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];
        const item = new FilterItem()
        item.found = true;
        item.checked = false;
        item.value = 'value';
        const item1 = new FilterItem()
        item1.found = true;
        item1.checked = true;
        item1.value = 'values';
        component.filterSource.dispalySource = [item,item1];
        component.id ="fcb"
       
        component.filterSource.updateFoundItems();
        component.openDropDown();
        fixture.detectChanges();
        expect(component.isActiveState).toBe(true);
      });
    });

    describe('onClickEvent', () => {
      it("can check onKeyUpFilterChecked2", () => {
        const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as unknown as MouseEvent;
        jest.spyOn(event, 'stopPropagation');
        component.onClickEvent(event);
        expect(event.stopPropagation).toHaveBeenCalled();
      });
    });

    describe('cancelFilter', () => {
      it('should check click1', () => {
        component.id = ''
        component.cancelFilter();
        fixture.detectChanges();
        expect(component.isActiveState).toBe(false);
      });
    });
});
