import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper";

import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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
          imports: [RouterTestingModule, FormsModule, 
            TranslocoTestingModule.forRoot({
              langs: { en: {} },
              translocoConfig: {
                availableLangs: ['en'],
                 defaultLang: 'en',
              }
            }),
            TranslocoLocaleModule
          ],
          declarations: [
              CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, ComboBoxComponent,
              FilterComboBoxComponent, FilterConditionComponent, InnerFilterComponent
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

    it("should create", () => {
        expect(component).toBeDefined()
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.source.length);
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.foundItems.length);
    });

    it("should have required UI", () => {
      const helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds([component.id, `${component.id}-text`, "ok-button", "cancel-button", "byvalue", "select-all", "clear", `${component.id}-value-input`]);
      helper.cantHaveIds(["bycondition"]);

      for (let i = 0; i < component.filterSource.source.length; i++){
        helper.mustHaveIds([`${component.id}-filter${i}-ccb`]);

        const elem = helper.getById(`${component.id}-filter${i}-text`);
        expect(elem).toBeDefined();
        expect(elem.innerText).toBe(component.filterSource.source[i].name);
      }

    });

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

      const spy = spyOn(component.searchFilter, 'emit').and.callThrough();
      component.filterData();
      expect(spy).toHaveBeenCalled();
      item.checked = false;
      
      component.filterData();

      component.openDropDown();
      expect(component.filterSource).toBeDefined();
      expect(component.isActiveState).toBe(true);
    });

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

    it("can check onKeyUpFilterChecked2", () => {
      const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as unknown as MouseEvent;
      spyOn(event, 'stopPropagation');
      component.onClickEvent(event);
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should check click1', () => {
      component.id = ''
      component.cancelFilter();
      fixture.detectChanges();
      expect(component.isActiveState).toBe(false);
    });
});
