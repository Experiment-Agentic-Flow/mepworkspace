import { EventEmitter, SimpleChange } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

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

import { ItemFormGrandRowComponent } from './item-form-grand-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { GrandCostItem, ItemUpdate, ItemRow } from "../ItemRowContainer/item-row";
import { Item } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Cost as CostItem } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { CostType } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { Wbs as WbsItem } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { Observable, of, Subscription, throwError } from "rxjs";
import { nameof } from "../../../utils/nameof";

describe(ItemFormGrandRowComponent.name, () => {
  let component: ItemFormGrandRowComponent;
  let fixture: ComponentFixture<ItemFormGrandRowComponent>;
  const testUnitCost = 12345;

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [
        ItemFormGrandRowComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, TwineCommonModule],
      providers: [{ provide: Store },
      { provide: ItemFormGrandRowComponent, useFactory: () => createComponentStub }]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormGrandRowComponent);
    component = fixture.componentInstance;

    // https://angular.io/guide/testing#component-with-inputs-and-outputs

    component.ngOnChanges({new: new SimpleChange(undefined,undefined,undefined)});
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<object>();
    

    component.ngOnChanges({
      item: new SimpleChange(undefined, undefined, true),
      grandCostItem: new SimpleChange(undefined, undefined, true),
      updated$: new SimpleChange(undefined, undefined, true)
    });

    const grandCostItem = new GrandCostItem();
    const costCenter = new CostCenter();
    const item = new Item();
    const updatedItem = new ItemUpdate<GrandCostItem>();
    item.id = "1";

    costCenter.id = "1";
    costCenter.name = "Central";

    grandCostItem.costCenter = costCenter;
    grandCostItem.displayNameUnitCost = "Unit Cost";
    grandCostItem.unitCost = testUnitCost;
    grandCostItem.displayNameTotal = "Total";
    grandCostItem.total = undefined;
    // assign inputs and outputs
    component.item = item;
    component.grandCostItem = grandCostItem;
    component.fieldChanged = fieldChanged;

    updatedItem.item = grandCostItem;
    updatedItem.fieldName = "unitCost";

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      grandCostItem: new SimpleChange(undefined, grandCostItem, true),
      updated$: new SimpleChange(undefined, updatedItem, true)
    });

    updatedItem.fieldName = "xxxx";
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      grandCostItem: new SimpleChange(undefined, grandCostItem, true),
      updated$: new SimpleChange(undefined, updatedItem, true)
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
    component.item=null;
    component.grandCostItem.costCenter=null;
    const id = component.generateElementId(nameof<GrandCostItem>("unitCost"));

    const input = helper.getById<HTMLInputElement>(id);
    expect(input).toBeDefined();

    if (input) {
      const text = input.attributes["ng-reflect-model"].value;
      expect(text).toBeDefined();

      const unitCost = parseInt(text, 10);
      expect(unitCost).toBe(testUnitCost);
    }

  });
  it('initFromUpdated', () => {

    const grandCostItem = new GrandCostItem();

    const costCenter = new CostCenter();
    costCenter.id = "1";
    costCenter.name = "Central";
    grandCostItem.costCenter = costCenter;
    grandCostItem.displayNameUnitCost = "Unit Cost";
    grandCostItem.unitCost = testUnitCost;
    grandCostItem.displayNameTotal = "Total";
    grandCostItem.total = 10;

    component.updated$ = new Observable();
    const updatedItem = new ItemUpdate<GrandCostItem>();
    updatedItem.item = grandCostItem;
    updatedItem.fieldName = "unitCost";

    component.updated$=of(updatedItem);
    component.initFromUpdated();

    updatedItem.item = component.grandCostItem;
    component.updated$=of(updatedItem);
    component.initFromUpdated();

    updatedItem.fieldName = "costs.costCenterId";
    component.updated$=of(updatedItem);
    component.initFromUpdated();

    //component.updated$=Observable.throw(new Error('error'));
    //component.initFromInputs();
  });

  it('On value changes',()=>{
    let fieldName = nameof<GrandCostItem>("total");
    component.fieldChanged.subscribe((fg: { itemRow: ItemRow, item: Item, values: Object }) => {
      if (fieldName)
        expect(fg.values!=undefined?fg.values["fieldName"]:fieldName).toEqual(fieldName);      
    });
    
    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == fieldName) {
        const newValue = logic.textInputLogic.value + "1"; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });
  })
}); 
