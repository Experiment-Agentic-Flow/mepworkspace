import { EventEmitter, SimpleChange } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Use this instead of HttpClientModule, or you may get Uncaught [object Object]
// See https://stackoverflow.com/questions/48101519/karma-start-fails-headlesschrome-error-uncaught-object-object
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../../common/twine-common.module";
import { FormsModule } from "@angular/forms";
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { DataEntryComponent } from "../../../common/DataEntryComponent";
import { InputLabelComponent } from "../../../common/inputlabel/InputLabelComponent";
import { TextInputComponent } from "../../../common/textinput/TextInputComponent";
import { TextInputErrorComponent } from "../../../common/textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "../../../common/errormessages/ErrorMessagesComponent";
import { ComboBoxComponent } from "../../../common/combobox/ComboBoxComponent";
import { CheckBoxComboBoxComponent } from "../../../common/combobox/CheckBoxComboBoxComponent";
import { CustomCheckBoxComponent } from "../../../common/checkbox/CustomCheckBoxComponent";
import { MockMatIconComponent } from "../../../../test/TestHelper";
import { Store } from '@ngrx/store';

import { ItemFormCostRowComponent } from './item-form-cost-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { Item } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Cost as CostItem } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { CostType } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { Wbs as WbsItem } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";


describe(ItemFormCostRowComponent.name, () => {
  let component: ItemFormCostRowComponent;
  let fixture: ComponentFixture<ItemFormCostRowComponent>;
  let testRate = 12345;

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ 
        ItemFormCostRowComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, TwineCommonModule, HttpClientTestingModule],
      providers: [{provide: Store},
        {provide: ItemFormCostRowComponent, useFactory: () => createComponentStub},
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormCostRowComponent);
    component = fixture.componentInstance;

    // https://angular.io/guide/testing#component-with-inputs-and-outputs
    
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<object>();
    const costItem = new CostItem();
    const jobCostCategoryWbsItems: WbsItem[] = [];
    const item = new Item();
    item.id = "1";
    item.costs = {};
    item.wbses = {};


    // wireup the costitem
    const costType = new CostType();

    costType.id = "1";
    costType.code = "Equipment";
    costType.name = "Equipment";
    costType.displayNameRate = "Rate";
    costType.displayNameUnitCost = "Unit Cost";

    const costCenter = new CostCenter();

    costCenter.id = "1";
    costCenter.name = "Central";
   
    costItem.costCenter = costCenter;

    costItem.costType = costType;

    costItem.rate = testRate;

    // assign inputs and outputs
    component.item = item;
    component.costItem = costItem;
    component.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
    component.fieldChanged = fieldChanged;

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      costItem: new SimpleChange(undefined, costItem, true)
    }); 
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(component.dataEntryLogics.length).toBeGreaterThan(0);
  });

  it("should display required UI items", () => {
    
      fixture.detectChanges();
      const helper = new TestHelper(fixture.debugElement);
      // Must have elements for data entry logic
      component.dataEntryLogics.forEach(logic => {
        const elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
    });

  it("should retrieve same value from representative input element that was loaded earlier", () => {

      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const nameof = <T>(name: keyof T) => name;   
      const id = component.generateElementId(nameof<CostItem>("rate"));
      const input = helper.getById<HTMLInputElement>(id);
      expect(input).toBeDefined();

      if (input) {
        const text = input.attributes["ng-reflect-model"].value;
        expect(text).toBeDefined();

        const rate = parseInt(text, 10);
        
        expect(rate).toBe(testRate);
      }

  });

});
