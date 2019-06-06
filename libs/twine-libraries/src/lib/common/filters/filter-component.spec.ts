import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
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
          imports: [MatIconModule, RouterTestingModule],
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
        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()
    });

    it("should have required UI", ()=>{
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
});