import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material"
import { TestHelper } from "../../../test/TestHelper"

import { FilterComboBoxComponent } from "./filter-combobox-component"
import { PrimaryButtonComponent } from '../buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from '../buttons/SecondaryButtonComponent';
import { CustomCheckBoxComponent } from '../checkbox/CustomCheckBoxComponent';
import { FilterSource } from './filter-component';

describe(FilterComboBoxComponent.name, () => {
    let component: FilterComboBoxComponent;
    let fixture: ComponentFixture<FilterComboBoxComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule],
          declarations: [
              CustomCheckBoxComponent, PrimaryButtonComponent, SecondaryButtonComponent, 
              FilterComboBoxComponent
            ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterComboBoxComponent);
        component = fixture.componentInstance;
        component.id = "fcb";
        component.filterSource = new FilterSource();
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"XYZ"}];
        component.filterSource.displayName = "Role";
        component.filterSource.columnName = "role";

        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()
        expect(component.dispalySource.length).toBe(component.filterSource.source.length);
    });

    it("should have required UI", ()=>{
      let helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds([component.id, `${component.id}-text`, "ok-button", "cancel-button", "byvalue", "select-all", "clear", "value-input"]);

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

    // Auto test will cover user interaction
});