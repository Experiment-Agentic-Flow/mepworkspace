import { EventEmitter, SimpleChange } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../../common/twine-common.module";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { TextInputLogicMode, TextInputLogic } from "../../../common/textinput/TextInputLogic";
//import { ComboBoxComponent } from "../../../common/combobox/ComboBoxComponent";
//import { CheckBoxComboBoxComponent } from "../../../common/combobox/CheckboxComboBoxComponent";
import { Store } from '@ngrx/store';

import { ItemFormItemRowComponent } from './item-form-item-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { ItemRow, ItemUpdate } from "../ItemRowContainer/item-row";
import { Item, Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { WbsType } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { Cost as CostItem } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { CostType } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { DataEntryMode } from "../../../common/DataEntryLogic";
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/cost-types/cost-type-row/cost-type-templates';
import { MockCostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/mock.costlibrary.service";
import { CostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service";
import { UnitDto } from "libs/twine-persist/src/lib/units/models/dto/unit-dto";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { Observable, of } from "rxjs";
import { DataType } from '@grapecity/wijmo'
import { TextInputRules } from "../../../utils/textinputrules/textinputrules";
import { ItemDto, ItemFieldNames } from "libs/twine-persist/src/lib/costlibraries/models/dto/item";

describe(ItemFormItemRowComponent.name, () => {
  let component: ItemFormItemRowComponent;
  let fixture: ComponentFixture<ItemFormItemRowComponent>;
  const descriptionText = "Concrete Slab";

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [
        ItemFormItemRowComponent
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, TwineCommonModule, HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [{ provide: Store },
      { provide: ItemFormItemRowComponent, useFactory: () => createComponentStub },
      { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } }]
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
    //const costItemAdded = new EventEmitter<CostType>();
    //const costItemRemoved = new EventEmitter<CostType>();

    const wbsTypes = [];
    const costCenters = [];
    const formulas = [];
    const units = [];

    const collections: {
      wbsTypes: WbsType[];
      costCenters: CostCenter[];
      systemCostTypes: CostType[];
      formulas: { id: string, name: string }[];
      units: UnitDto[];
    } = { wbsTypes: wbsTypes, costCenters: costCenters, systemCostTypes: systemCostTypes, formulas: formulas, units: units };

    const itemRow = new ItemRow(item, collections, wbsTypes);

    item.description = descriptionText;
    item.takeOffUnit = "each";
    item.code = "abc123";
    item.costs = {};
    item.id = '1';
    item.formulaId = "formula";
    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    item.costs[systemCostTypes[0].code] = cost;

    itemRow.collections.systemCostTypes[1].isDeleted = true;
    component.itemRow = itemRow;
    // Ditto
    //component.systemCostTypes = systemCostTypes;
    component.itemColumnInfos = itemColumnInfos;
    component.fieldChanged = fieldChanged;
    //component.costItemAdded = costItemAdded;
    //component.costItemRemoved = costItemRemoved;

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, undefined, true),
    });
    component.ngOnChanges({
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
      updated$:new SimpleChange(undefined, systemCostTypes, true),
    });
    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      itemColumnInfos: new SimpleChange(undefined, itemColumnInfos, true),
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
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
    let fieldName = nameof<Item>("description");

    // logic.dataChanged will try to save the data
    component.itemService = new MockCostLibraryItemService() as CostLibraryItemService;

    component.fieldChanged.subscribe((fg: { itemRow: ItemRow, item: Item, values: Object }) => {
      if (fieldName)
        expect(fg.values["fieldName"] == 'id' ? 'code' : fg.values["fieldName"]).toEqual(fieldName);
      else
        expect(fg.values["fieldName"]).toEqual(field);

    });

    fixture.detectChanges();

    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == fieldName) {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
        const newValue = logic.textInputLogic.value + "1"; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });

    fieldName = nameof<Item>("code");

    // logic.dataChanged will try to save the data
    component.itemService = new MockCostLibraryItemService() as CostLibraryItemService;
    component.itemRow.item.code = undefined;

    fixture.detectChanges();

    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == fieldName) {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
        const newValue = logic.textInputLogic.value + "1"; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });

    component.itemRow.item.code = "abc123";
    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == fieldName) {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
        const newValue = logic.textInputLogic.value + "1"; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });

    fieldName = nameof<Item>("formulaId");
    // logic.dataChanged will try to save the data
    fixture.detectChanges();

    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == fieldName) {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
        const newValue = logic.textInputLogic == undefined ? '' : logic.textInputLogic.value + "1"; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });

    let field = ItemFieldNames.costTypes;
    fieldName = undefined;
    component.itemRow.item.code = "abc123";

    // logic.dataChanged will try to save the data
    fixture.detectChanges();

    component.dataEntryLogics.forEach(logic => {
      if (logic.dataEntryInfo.fieldName == field) {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
        const newValue = []; // change the existing value
        logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
      }
    });
  });

  it("simulate creating data for checked Cost Type checkboxes", () => {
    const helper = new TestHelper(fixture.debugElement);
    const nameof = <T>(name: keyof T) => name;
    const numberOfSelectedCostCenters = 1; // no cost centers

    fixture.detectChanges();

    // use a mock service that returns it's results immediately
    component.itemService = new MockCostLibraryItemService() as CostLibraryItemService;

    const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    // add two costs
    let selectedIds = [mockCostTypes[0].id, mockCostTypes[1].id];

    component.changeSetOfCostsForItem(selectedIds);

    expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

    let matches = component.itemRow.costItems.filter(ci => ci.costType.id === mockCostTypes[1].id);
    expect(matches.length).toBe(1 * numberOfSelectedCostCenters);

    // remove a cost
    selectedIds = [mockCostTypes[1].id];

    component.changeSetOfCostsForItem(selectedIds);

    expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

    matches = component.itemRow.costItems.filter(ci => ci.costType.id === mockCostTypes[1].id);
    expect(matches.length).toBe(1 * numberOfSelectedCostCenters);

    component.itemService=undefined;
    selectedIds = [];

    component.changeSetOfCostsForItem(selectedIds);

    expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

    matches = component.itemRow.costItems.filter(ci => ci.costType.id === mockCostTypes[1].id);
    expect(matches.length).toBe(0);

    selectedIds = [mockCostTypes[1].id];
    component.changeSetOfCostsForItem(selectedIds);

    expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

    matches = component.itemRow.costItems.filter(ci => ci.costType.id === mockCostTypes[1].id);
    expect(matches.length).toBe(1 * numberOfSelectedCostCenters);

  });


  it("simulate creating data for selected Cost Centers", () => {
    const helper = new TestHelper(fixture.debugElement);
    const nameof = <T>(name: keyof T) => name;
    let numberOfSelectedCostCenters;

    fixture.detectChanges();

    // use a mock service that returns it's results immediately
    component.itemService = new MockCostLibraryItemService() as CostLibraryItemService;

    // simulate turning off all the checkboxes
    component.changeSetOfCostsForItem([]);

    let costCenter = new CostCenter();
    costCenter.name = "East";
    component.itemRow.collections.costCenters.push(costCenter);
    costCenter = new CostCenter();
    costCenter.name = "West";
    component.itemRow.collections.costCenters.push(costCenter);
    costCenter = new CostCenter();
    costCenter.name = "Central";
    component.itemRow.collections.costCenters.push(costCenter);

    const costCenters = component.itemRow.collections.costCenters.slice();

    numberOfSelectedCostCenters = costCenters.length;
    component.itemRow.showTheseCostCenters(costCenters);

    const mockCostTypes = CostTypeTemplates.getMockCostTypes();
    const selectedIds = [mockCostTypes[0].id, mockCostTypes[1].id];

    // simulate turning on some of the cost checkboxes
    component.changeSetOfCostsForItem(selectedIds);

    expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

    const matches = component.itemRow.costItems.filter(ci => ci.costType.id === mockCostTypes[1].id);
    expect(matches.length).toBe(1 * numberOfSelectedCostCenters);
    if (matches.length) {
      expect(matches[0].costCenter.name).toBe(costCenters[0].name);
    }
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
            if (!costTypeIds.includes(costItem.costType.id))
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

  it('Should initialize Updated', () => {

    component.updated$ = undefined;
    component.initFromUpdated();

    const updatedItem = new ItemUpdate<Item>();
    component.updated$ = new Observable();
    //let spy = spyOn(component.updated$, 'subscribe');
    updatedItem.item = new Item();

    updatedItem.item.description = descriptionText;
    updatedItem.item.code = "abc123";
    updatedItem.item.id = '1';

    updatedItem.item = component.itemRow.item;
    component.updated$ = of(updatedItem);
    component.initFromUpdated();

    updatedItem.item = new Item();
    updatedItem.item = component.itemRow.item;

    component.updated$ = of(updatedItem);
    component.initFromUpdated();

  })

  it('On Focus and Focus out', () => {
    spyOn(component.focusChanged, 'emit');
    let result = component.focusChanged.next;
    component.onFocus();
    expect(result).toBeTruthy();

    component.onFocusOut();
  })

  it('should validate Item code on key', () => {
    component.logicItemCode.textInputLogic = new TextInputLogic();

    component.logicItemCode.textInputLogic.value = '';
    expect(component.validateItemCodeOnKey()).toBeTruthy();

    component.logicItemCode.textInputLogic.value = 'new';
    expect(component.validateItemCodeOnKey()).toBeTruthy();

    component.logicItemCode.textInputLogic.value = 'Largest value to validate Maximum length';
    expect(component.validateItemCodeOnKey()).toBeFalsy();

    component.logicItemCode.textInputLogic.value = '/^[^\x7F\x00-\x1F]*$/';
    expect(component.validateItemCodeOnKey()).toBeFalsy();
  });

  it('should validate code on Blur', () => {
    component.logicItemCode.textInputLogic = new TextInputLogic();
    expect(component.validateItemCodeOnBlur()).toBe(false);

    component.logicItemCode.textInputLogic.value = 'new';
    expect(component.validateItemCodeOnBlur()).toBe(true);

    component.logicItemCode.textInputLogic.value = 'Largest name value to test MAximum Length';
    expect(component.validateItemCodeOnBlur()).toBe(false);

    component.logicItemCode.textInputLogic.value = 'new';
    let item = new ItemVM();
    component.testItemUniqueItemCode = { isUnique: (item, value: 'new') => false }
    expect(component.validateItemCodeOnBlur()).toBe(false);

    component.logicItemCode.textInputLogic.value = 'new';
    component.logicItemCode.textInputLogic.setInitialValue('hi');
    expect(component.validateItemCodeOnBlur()).toBe(undefined);

    component.logicItemCode.textInputLogic.value = '/^[^\x7F\x00-\x1F]*$/';
    expect(component.validateItemCodeOnBlur()).toBe(false);

  })

  it('Should get default value for datatype', () => {
    expect(component.defaultValueFromDataType(DataType.Number)).toBe(0);
    expect(component.defaultValueFromDataType(DataType.Boolean)).toBe(false);
    expect(component.defaultValueFromDataType(DataType.Object)).toBe(undefined);
    expect(component.defaultValueFromDataType(DataType.Array)).toBe("");

  })

  it('initialize from inputs', () => {
    component.itemRow.item = undefined;
    component.initFromInputs();

    component.itemRow.item = new Item();
    component.itemRow.item.description = descriptionText;
    component.itemRow.item.takeOffUnit = "each";
    component.itemRow.item.code = undefined;
    component.itemRow.item.costs = {};
    component.itemRow.item.id = '1';
    const systemCostTypes = CostTypeTemplates.getMockCostTypes();

    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    component.itemRow.item.costs[systemCostTypes[0].code] = cost;

    component.columnInfos = [];
    let columnInfos = { fieldDisplayName: "code", fieldName: "code", dataType: DataType.String, format: "", align: "left", width: "19%", "dataEntryMode": DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength), required: true };

    component.columnInfos.push(columnInfos);
    component.initFromInputs();

  })

  it('costType Selected Ids', () => {
    expect(component.costTypeSelectedIds(undefined).length).toBe(0);
    component.itemRow.item.costs=undefined;
    expect(component.costTypeSelectedIds([]).length).toBe(0);

  })
})
