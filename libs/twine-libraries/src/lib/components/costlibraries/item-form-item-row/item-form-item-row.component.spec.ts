import { EventEmitter, SimpleChange } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../../common/twine-common.module";
import { MatIconModule, MatIcon } from "@angular/material"
import { DataEntryComponent } from "../../../common/DataEntryComponent";
import { InputLabelComponent } from "../../../common/inputlabel/InputLabelComponent"
import { TextInputLogic, TextInputLogicMode } from "../../../common/textinput/TextInputLogic";
import { TextInputErrorComponent } from "../../../common/textinput/TextInputErrorComponent"
import { ErrorMessagesComponent } from "../../../common/errormessages/ErrorMessagesComponent"
import { ComboBoxComponent } from "../../../common/combobox/ComboBoxComponent";
import { CheckBoxComboBoxComponent } from "../../../common/combobox/CheckboxComboBoxComponent";
import { MockMatIconComponent } from "../../../../test/TestHelper"
import { Store } from '@ngrx/store';

import { ItemFormItemRowComponent } from './item-form-item-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { ItemRow } from "../ItemRowContainer/item-row";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { DxAutocompleteComponent } from "devextreme-angular";
import { DataEntryMode } from "../../../common/DataEntryLogic";
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/costtype-row/costtype-templates';

// TODO: Fix it
xdescribe(ItemFormItemRowComponent.name, () => {
  let component: ItemFormItemRowComponent;
  let fixture: ComponentFixture<ItemFormItemRowComponent>;
  const descriptionText = "Concrete Slab";

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ 
        ItemFormItemRowComponent, 
        //DataEntryComponent, 
        //InputLabelComponent, 
        //TextInputComponent, 
        //TextInputErrorComponent, 
        //ErrorMessagesComponent
        //CustomCheckBoxComponent,
        //ComboBoxComponent, 
        //CheckBoxComboBoxComponent
      ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule ],
      providers: [{provide: Store},
        {provide: ItemFormItemRowComponent, useFactory: () => createComponentStub},
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormItemRowComponent);
    component = fixture.componentInstance;

    const item = new Item();
    const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    // https://angular.io/guide/testing#component-with-inputs-and-outputs
    
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<object>();
    const systemCostTypes = mockCostTypes;//: CostType[] = [];
    const itemColumnInfos = undefined; // yes, undefined
    const costItemAdded = new EventEmitter<CostType>();
    const costItemRemoved = new EventEmitter<CostType>();

    const wbsTypes = [];
    const costCenters = [];
    const jcWbsItems = [];
    const formulas = [];
    const itemRow = new ItemRow(item, undefined, wbsTypes);

    item.description = descriptionText;
    item.takeoffUnit = "each";
    item.code = "abc123";
    item.costs = {};

    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    item.costs[systemCostTypes[0].code] = cost;

    component.itemRow = itemRow;
    // Ditto
    //component.systemCostTypes = systemCostTypes;
    component.itemColumnInfos = itemColumnInfos;
    component.fieldChanged = fieldChanged;
    component.costItemAdded = costItemAdded;
    component.costItemRemoved = costItemRemoved;

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      itemColumnInfos : new SimpleChange(undefined, itemColumnInfos, true),
      systemCostTypes : new SimpleChange(undefined, systemCostTypes, true),
    });
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it("should display required UI items", () => {
    
    fixture.detectChanges();
    
    const helper = new TestHelper(fixture.debugElement);

      component.dataEntryLogics.forEach(logic => {
        let lid = logic.id;
        let elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
  });

  it("should publish changes to parent", () => {
    const helper = new TestHelper(fixture.debugElement);
    const nameof = <T>(name: keyof T) => name;

    component.fieldChanged.subscribe((fg: {itemRow: ItemRow, item: Item, values: Object }) => {
        Object.keys(fg.values).forEach(key => {
            const expected = fg.values[key];
            const actual = fg.item[key];

            expect(expected).toEqual(actual);
        });
    });

    fixture.detectChanges();
    
    component.dataEntryLogics.forEach(logic => {
        if (logic.dataEntryInfo.fieldName ==   nameof<Item>("description")) {
            const id = ItemFormItemRowComponent.generateElementId(this.itemRow, nameof<Item>("description"));
            logic.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.value);
        }
    });
  });

    it("should retrieve same value from representative UI element that was loaded earlier", () => {
        const helper = new TestHelper(fixture.debugElement);

        component.dataEntryLogics.forEach(logic => {
            const id = ItemFormItemRowComponent.generateElementId(component.itemRow, logic.dataEntryInfo.fieldName);

            if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.TextInput) {
                const input = helper.getById<HTMLInputElement>(id);
                expect(input).toBeDefined();

                if (input) {
                    const expected = component.itemRow.item[logic.dataEntryInfo.fieldName];                 
                    //const actual = input.attributes["ng-reflect-model"].value;

                    if (logic.textInputLogic.logicMode === TextInputLogicMode.Integer || logic.textInputLogic.logicMode === TextInputLogicMode.FloatingPoint) {
                        const actual = logic.textInputLogic.floatingPointValue; 
                        expect(expected).toBe(actual);
                    } else if (logic.textInputLogic.logicMode === TextInputLogicMode.Text) {
                        const actual = logic.textInputLogic.value; 
                        expect(expected).toBe(actual);
                    }
                }
            } else if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.CheckboxComboBox) {
                const input = helper.getById<HTMLElement>(id);
                expect(input).toBeDefined();

                if (input) {
                    const costTypeIds: string[] = [];
                    component.itemRow.costItems.forEach(costItem => {
                        if ( ! costTypeIds.includes(costItem.costType.id))
                            costTypeIds.push(costItem.costType.id);
                    });                
                    
                    for (let index = 0; index < costTypeIds.length; ++index) {
                        const actual = logic.checkBoxComboBoxSelectedIds[index]; 
                        const expected = costTypeIds[index]; 
                        expect(expected).toBe(actual);
                    }
                }
            }
        });

    });
})
