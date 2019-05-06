import { EventEmitter } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../../common/twine-common.module";
import { MatIconModule, MatIcon } from "@angular/material"
import { DataEntryComponent } from "../../../common/DataEntryComponent";
import { InputLabelComponent } from "../../../common/inputlabel/InputLabelComponent"
import { TextInputComponent } from "../../../common/textinput/TextInputComponent";
import { TextInputErrorComponent } from "../../../common/textinput/TextInputErrorComponent"
import { ErrorMessagesComponent } from "../../../common/errormessages/ErrorMessagesComponent"
import { ComboBoxComponent } from "../../../common/combobox/ComboBoxComponent";
import { CheckBoxComboBoxComponent } from "../../../common/combobox/CheckboxComboBoxComponent";
import { MockMatIconComponent } from "../../../../test/TestHelper"
import { Store } from '@ngrx/store';

import { ItemFormItemRowComponent } from './item-form-item-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { ItemRow } from "../item-row-container/item-row";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { DxAutocompleteComponent } from "devextreme-angular";

/*
describe(ItemFormItemRowComponent.name, () => {
  let component: ItemFormItemRowComponent;
  let fixture: ComponentFixture<ItemFormItemRowComponent>;
  const descriptionText = "Concrete Slab";

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ 
        ItemFormItemRowComponent, 
        DataEntryComponent, 
        InputLabelComponent, 
        TextInputComponent, 
        TextInputErrorComponent, 
        ErrorMessagesComponent
        //CustomCheckBoxComponent,
        //ComboBoxComponent, 
        //CheckBoxComboBoxComponent
      ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule ],
      providers: [{provide: Store},
        {provide: ItemFormItemRowComponent, useFactory: () => createComponentStub}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormItemRowComponent);
    component = fixture.componentInstance;

    const item = new Item();

    // https://angular.io/guide/testing#component-with-inputs-and-outputs
    
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<string>();
    const itemRow = new ItemRow(item);
    const systemCostTypes: CostType[] = [];
    const itemColumnInfos = [];
    const costItemAdded = new EventEmitter<CostType>();
    const costItemRemoved = new EventEmitter<CostType>();

    item.description = descriptionText;

    component.itemRow = itemRow;
    component.systemCostTypes = systemCostTypes;
    component.itemColumnInfos = itemColumnInfos;
    component.fieldChanged = fieldChanged;
    component.costItemAdded = costItemAdded;
    component.costItemRemoved = costItemRemoved;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should display required UI items", () => {
    
      const helper = new TestHelper(fixture.debugElement);
      const id = component.generateElementId("description");

      const element = helper.getElementById(id);
      expect(element).toBeTruthy();

      if (element) {
        const description = element.innerText;

        expect(description).toBe(descriptionText);
      }
  });

});
*/
