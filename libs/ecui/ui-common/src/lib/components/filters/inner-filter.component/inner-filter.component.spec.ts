import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { createKeyboardEvent, TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper";

import { DataType } from  '@hcworkspace/ecui/utils-common-model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { filter } from 'rxjs/operators';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { SecondaryButtonComponent } from '../../buttons/secondary-button/secondary-button.component';
import { ComboBoxComponent } from '../../combobox/combobox.component';
import { KeyboardEventKey } from '../../common/keyboard';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { FilterConditionComponent } from '../filter-conditions/filter-condition-component';
import { BetweenCondition } from '../filter-conditions/filter-conditions';
import { FilterItem, FilterSource } from '../filter-conditions/filter-source';
import { InnerFilterComponent } from "./inner-filter.component";

describe(InnerFilterComponent.name, () => {
    let component: InnerFilterComponent;
    let fixture: ComponentFixture<InnerFilterComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
          imports: [
            RouterTestingModule,
            FormsModule, 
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
              InnerFilterComponent, FilterConditionComponent
            ]
        })
        .compileComponents();
      });

    beforeEach(() => {
        fixture = TestBed.createComponent(InnerFilterComponent);
        component = fixture.componentInstance;
        component.id = "fcb";
        component.filterSource = new FilterSource("role", "Role");
        component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];
        component.filterSource.isUnique = true;

        component.filterSource.initDisplaySource();
        fixture.detectChanges();
      });

    it("should create", () => {
        expect(component).toBeDefined()
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.source.length);
        expect(component.filterSource.dispalySource.length).toBe(component.filterSource.foundItems.length);
        component.isActiveState = true;
        expect(component.isActive).toBeTruthy();
        component.isActiveState = false;
        expect(component.isActive).toBeFalsy()
    });

    it("should have required UI", () => {
      const helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds(["byvalue", "select-all", "clear", `${component.id}-value-input`]);
      helper.cantHaveIds(["bycondition"]);

      for (let i = 0; i < component.filterSource.source.length; i++){
        helper.mustHaveIds([`${component.id}-filter${i}-ccb`]);

        const elem = helper.getById(`${component.id}-filter${i}-text`);
        expect(elem).toBeDefined();
        expect(elem.innerText).toBe(component.filterSource.source[i].name);
      }

      component.onExpandCollapseClick();

      component.notifyFilterChanged = true;
      component.onExpandCollapseClick();

      fixture.detectChanges();
      helper.cantHaveIds(["select-all", "clear", "value-input"]);
    });

    it("can select all and deselect some", () => {
      expect(component.filterSource.foundItems.length).toBeGreaterThan(0);
      component.filterSource.foundItems[0].checked = false;
      
      component.selectAll();
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length);

      component.selectedOptionsToFilter = undefined;
      component.filterChecked(component.filterSource.dispalySource[0]);
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length - 1);

      component.clearFilterOption();
      fixture.detectChanges();
      expect(component.filterSource.filterCount).toBe(0);
    });
    
    it("can find items", () => {
      component.input = "A";
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(2);

      component.input = "";
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(3);

      const helper = new TestHelper(fixture.debugElement);
      // tslint:disable-next-line: no-unused-expression
      helper.mustHaveIds["clearsearch"];

      component.clearSearch();
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(component.filterSource.source.length);
      // tslint:disable-next-line: no-unused-expression
      helper.cantHaveIds["clearsearch"];

      component.input = "X";
      fixture.detectChanges();
      
      expect(component.filterSource.foundItems.length).toBe(0);
      component.filterSource = undefined;
      component.clearSearch();
    });
    
    it("can check onKeyUpFilterChecked", () => {
      //const spy = spyOn(component, 'toggleCondition');
      component.onKeyUpFilterChecked({ key: KeyboardEventKey.Space } as KeyboardEvent, filter as unknown as FilterItem);
      expect(component.filterChecked).toBeTruthy();

      component.onKeyUpFilterChecked({ key: KeyboardEventKey.Enter } as KeyboardEvent, filter as unknown as FilterItem);
      fixture.detectChanges();
      expect(component.filterChecked).toBeTruthy();

      let id = `${component.id}-filter0-li`;
      let id1 = `${component.id}-filter1-li`;
      let item = document.getElementById(id);
      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowRight), item);

      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowDown), item);
      expect(document.activeElement.id).toBe(id1);

      item = document.getElementById(id1);
      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowUp), item);
      expect(document.activeElement.id).toBe(id);
    });

    it("can check onKeyUpFilterChecked3", () => {
      const spy = spyOn(component, 'toggleCondition');
      component.onKeyUpFilterChecked({ key: KeyboardEventKey.F1 } as KeyboardEvent, filter as unknown as FilterItem);
      expect(spy).not.toHaveBeenCalled();
    });

    it("can check onKeyUpFilterChecked1", () => {
        const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as unknown as MouseEvent;
        spyOn(event, 'preventDefault');
        spyOn(event, 'stopPropagation');
        component.onClick(event);
        expect(event.preventDefault).toHaveBeenCalled();
        component.onClick(event);

        expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should check click2', () => {
      document.getElementById(`${component.id}-value-input`)
      fixture.detectChanges();
      component.setClearAndFocus();
      fixture.detectChanges();
      expect(component.clearSearch).toBeTruthy();

      document.getElementById(`${component.id}-value-input`).id = "id";
      fixture.detectChanges();
      component.setClearAndFocus();
      expect(component.clearSearch).toBeTruthy();

    });

    it('hide Filter By Value',()=>{
      component.filterSource = new FilterSource("role", "Role");
      component.filterSource.dataType = DataType.Boolean;
      expect(component.hideFilterByValue).toBeTruthy();

      component.filterSource.dataType = DataType.Number;
      component.filterSource.conditionId = 'none';
      expect(component.hideFilterByValue).toBeTruthy();
    })
});

describe(InnerFilterComponent.name + ' - condition', () => {
  let component: InnerFilterComponent;
  let fixture: ComponentFixture<InnerFilterComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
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
          InnerFilterComponent, FilterConditionComponent
        ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InnerFilterComponent);
    component = fixture.componentInstance;
    component.id = "fcb";
    component.filterSource = new FilterSource("role", "Role");
    component.filterSource.source = [{id:1, name:"ABC"}, {id:2, name:"DEF"}, {id:3, name:"Copy of ABC"}];

    component.filterSource.useCondition = true;
    component.filterSource.condition = new BetweenCondition();
    component.filterSource.conditionId = 'Between';
    component.filterSource.conditionValue = "ABC";
    component.filterSource.conditionValue2 = "DEF";

    component.filterSource.initDisplaySource();
    fixture.detectChanges();
  });

  it("can work with filter by condition", () => {
    expect(component.showFilterCondition).toBeTruthy();

    const spy = spyOn(component.filterChanged, 'emit');
    component.notifyFilterChanged = true;
    component.onCondChanged({id: 'Contain', name: 'Contain'});
    expect(spy).toHaveBeenCalled();

    component.toggleCondition();
    expect(component.showFilterCondition).toBeFalsy();

    component.onCondInputChanged(1);

    component.onCondInputChanged(2);

  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
