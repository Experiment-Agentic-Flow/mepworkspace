import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';

import { ItemFormItemRowComponent } from './item-form-item-row.component';
//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemRow, ItemRowCollections, ItemUpdate } from '@hcworkspace/ecui/shared/cost-library/feature';

import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  MockCostLibraryItemService,
  CostLibraryItemService,
  ItemDto,
  ItemFieldNames,
  Item,
  Item as ItemVM,
  Cost as CostItem,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Observable, of, throwError } from 'rxjs';
import {
  WbsType as WbsTypeEst,
  Estimate,
  EstimateItem,
  EstimateComponent,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsItem as WbsItemEst } from '@hcworkspace/ecui/shared/estimates/feature';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { FieldPath, RepositoryByKey, TextInputRules, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';
import {
  TextInputLogic,
  TextInputLogicMode,
  UiCommonModule,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { KeyQuantityType } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

describe('ItemFormItemRowComponent', () => {
  let component: ItemFormItemRowComponent;
  let fixture: ComponentFixture<ItemFormItemRowComponent>;
  const descriptionText = 'Concrete Slab';
  let addSpy;
  let updateSpy;
  const repositoryByKeyForUnits = new RepositoryByKey<UnitWithCode>('code');

  beforeEach(async () => {
    const createComponentStub = <any>{};

    const unitRepositoryStub = <any>{
      getRepositoryByKey: () => {
        return repositoryByKeyForUnits;
      },
    };

    await TestBed.configureTestingModule({
      declarations: [ItemFormItemRowComponent],
      imports: [
        FormsModule,
        UiCommonModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule.withRoutes([{ path: 'estimates', component: EstimateComponent }]),
      ],
      providers: [
        { provide: Store },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: ItemFormItemRowComponent, useFactory: () => createComponentStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://service/costlibraries' } },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormItemRowComponent);
    component = fixture.componentInstance;
    localStorage.setItem('selectedFeature', 'estimates');
    const item = new Item();
    const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    // https://angular.io/guide/testing#component-with-inputs-and-outputs

    // set up inputs and outputs
    const fieldChanged = new EventEmitter<{
      itemRow: ItemRow;
      item: Item;
      trackableChangeUpdate: TrackableChangeUpdate;
    }>();
    const systemCostTypes = mockCostTypes; //: CostType[] = [];
    //const costItemAdded = new EventEmitter<CostType>();
    //const costItemRemoved = new EventEmitter<CostType>();

    const wbsTypes = [];
    const costCenters = [];
    const formulas = [];
    const units = [];
    const keyQuantityTypes = [];

    const collections: ItemRowCollections = {
      wbsTypes: wbsTypes,
      costCenters: costCenters,
      systemCostTypes: systemCostTypes,
      keyQuantityTypes: keyQuantityTypes,
      formulas: formulas,
      units: units,
    } as ItemRowCollections;

    const itemRow = new ItemRow(item, collections, wbsTypes);

    item.description = descriptionText;
    item.takeoffUnit = 'each';
    item.code = 'abc123';
    item.costs = {};
    item.id = '1';
    item.formulaId = 'formula';
    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    item.costs[systemCostTypes[0].code] = cost;

    itemRow.collections.systemCostTypes[1].isDeleted = true;
    component.itemRow = itemRow;
    // Ditto
    //component.systemCostTypes = systemCostTypes;
    component.fieldChanged = fieldChanged;
    //component.costItemAdded = costItemAdded;
    //component.costItemRemoved = costItemRemoved;

    // simulate angular reporting changes to inputs

    const itemService = TestBed.inject(CostLibraryItemService);
    addSpy = jest
      .spyOn(itemService, 'add')
      .mockReturnValue(of({ idFieldName: 'fname', imageFieldName: 'image' }) as any);
    updateSpy = jest.spyOn(itemService, 'update');
    updateSpy.mockReturnValue(throwError({ status: 404 }) as any);

    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, undefined, true),
    });
    component.ngOnChanges({
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
      updated$: new SimpleChange(undefined, systemCostTypes, true),
    });
    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
    });

    let column = {
      fieldDisplayName: 'WBS',
      fieldName: ItemFieldNames.wbsTypes,
      dataType: DataType.Object,
      format: '',
      align: 'left',
      width: '19%',
      dataEntryMode: DataEntryMode.CheckboxComboBox,
    };

    component.columnInfos.push(<any>column);
  });
  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeDefined();
    });

    it('should display required UI items', () => {
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);

      component.dataEntryLogics.forEach((logic) => {
        const lid = logic.id;
        const elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
    });
  });

  describe('changeSetOfCostsForItem', () => {
    it('should add and remove cost items when cost type selection changes', () => {
      const helper = new TestHelper(fixture.debugElement);
      const nameof = <T>(name: keyof T) => name;
      const numberOfSelectedCostCenters = 1; // no cost centers

      fixture.detectChanges();

      // use a mock service that returns it's results immediately
      component.itemService = new MockCostLibraryItemService() as unknown as CostLibraryItemService;

      const mockCostTypes = CostTypeTemplates.getMockCostTypes();

      // add two costs
      let selectedIds = [mockCostTypes[0].id, mockCostTypes[1].id];

      component.changeSetOfCostsForItem(selectedIds);

      expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

      let matches = component.itemRow.costItems.filter((ci) => ci.costType.id === mockCostTypes[1].id);
      expect(matches.length).toBe(1 * numberOfSelectedCostCenters);

      // remove a cost
      selectedIds = [mockCostTypes[1].id];

      component.changeSetOfCostsForItem(selectedIds);

      expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

      matches = component.itemRow.costItems.filter((ci) => ci.costType.id === mockCostTypes[1].id);
      expect(matches.length).toBe(1 * numberOfSelectedCostCenters);

      component.itemService = undefined;
      selectedIds = [];

      component.changeSetOfCostsForItem(selectedIds);

      expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

      matches = component.itemRow.costItems.filter((ci) => ci.costType.id === mockCostTypes[1].id);
      expect(matches.length).toBe(0);

      selectedIds = [mockCostTypes[1].id];
      component.itemRow.item = new EstimateItem('1', '1');
      component.changeSetOfCostsForItem(selectedIds);

      expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

      matches = component.itemRow.costItems.filter((ci) => ci.costType.id === mockCostTypes[1].id);
      expect(matches.length).toBe(1 * numberOfSelectedCostCenters);
    });

    it('should create correct number of cost items when cost centers are configured', () => {
      const helper = new TestHelper(fixture.debugElement);
      const nameof = <T>(name: keyof T) => name;
      let numberOfSelectedCostCenters;

      fixture.detectChanges();

      // use a mock service that returns it's results immediately
      component.itemService = new MockCostLibraryItemService() as unknown as CostLibraryItemService;

      // simulate turning off all the checkboxes
      component.changeSetOfCostsForItem([]);

      let costCenter = new CostCenter();
      costCenter.name = 'East';
      component.itemRow.collections.costCenters.push(costCenter);
      costCenter = new CostCenter();
      costCenter.name = 'West';
      component.itemRow.collections.costCenters.push(costCenter);
      costCenter = new CostCenter();
      costCenter.name = 'Central';
      component.itemRow.collections.costCenters.push(costCenter);

      const costCenters = component.itemRow.collections.costCenters.slice();

      numberOfSelectedCostCenters = costCenters.length;
      component.itemRow.showTheseCostCenters(costCenters);

      const mockCostTypes = CostTypeTemplates.getMockCostTypes();
      const selectedIds = [mockCostTypes[0].id, mockCostTypes[1].id];

      // simulate turning on some of the cost checkboxes
      component.changeSetOfCostsForItem(selectedIds);

      expect(component.itemRow.costItems.length).toBe(selectedIds.length * numberOfSelectedCostCenters);

      const matches = component.itemRow.costItems.filter((ci) => ci.costType.id === mockCostTypes[1].id);
      expect(matches.length).toBe(1 * numberOfSelectedCostCenters);
      // if (matches.length) {
      //   expect(matches[0].costCenter.name).toBe(costCenters[0].name);
      // }
    });
  });

  describe('initFromInputs', () => {
    it('should retrieve same value from representative UI element when loaded from inputs', () => {
      const helper = new TestHelper(fixture.debugElement);

      component.dataEntryLogics.forEach((logic) => {
        const id = ItemFormItemRowComponent.generateElementId(component.itemRow, logic.dataEntryInfo.fieldName);

        if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.TextInput) {
          const input = helper.getById<HTMLInputElement>(id);
          expect(input).toBeDefined();

          if (input) {
            const expected = component.itemRow.item[logic.dataEntryInfo.fieldName];
            //const actual = input.attributes["ng-reflect-model"].value;

            if (
              logic.textInputLogic.logicMode === TextInputLogicMode.Integer ||
              logic.textInputLogic.logicMode === TextInputLogicMode.FloatingPoint
            ) {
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
            component.itemRow.costItems.forEach((costItem) => {
              if (!costTypeIds.includes(costItem.costType.id)) {
                costTypeIds.push(costItem.costType.id);
              }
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

    it('should initialize data entry logics from inputs when item and columns are set', () => {
      component.itemRow.item = undefined;
      component.initFromInputs();

      component.itemRow.item = new Item();
      component.itemRow.item.description = descriptionText;
      // component.itemRow.item.takeoffUnit = "each";
      component.itemRow.item.code = undefined;
      // component.itemRow.item.costs = {};
      component.itemRow.item.id = '1';
      const systemCostTypes = CostTypeTemplates.getMockCostTypes();

      const cost = new CostItem();
      cost.rate = 100;
      cost.costType = systemCostTypes[0];
      // component.itemRow.item.costs[systemCostTypes[0].code] = cost;

      component.columnInfos = [];

      const columnInfo1 = {
        fieldDisplayName: 'code',
        fieldName: 'code',
        dataType: DataType.String,
        format: '',
        align: 'left',
        width: '19%',
        dataEntryMode: DataEntryMode.TextInput,
        rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength),
        required: true,
      };
      component.columnInfos.push(<any>columnInfo1);
      component.languageChanged();

      component.itemRow.collections.wbsTypes = [];
      const wbsType = new WbsType();
      wbsType.id = '1';
      wbsType.code = 'minor';
      wbsType.name = 'Minor';

      const wbs = new WbsItemEst('1', '1');
      wbs.wbsType = wbsType as unknown as WbsTypeEst;
      wbs.wbsTypeId = wbsType.id;

      component.itemRow.item['wbsItems'] = {
        getAll: () => {
          return [wbsType.name];
        },
      };

      component.itemRow.collections.wbsTypes.push(wbsType);

      const columnInfo2 = {
        fieldDisplayName: 'wbs',
        fieldName: 'wbs',
        dataType: DataType.String,
        format: '',
        align: 'left',
        width: '19%',
        dataEntryMode: DataEntryMode.TextInput,
        rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength),
        required: true,
      };
      component.columnInfos.push(<any>columnInfo2);

      const columnInfo3 = {
        fieldDisplayName: 'combo',
        fieldName: 'wbs',
        dataType: DataType.String,
        format: '',
        align: 'left',
        width: '19%',
        dataEntryMode: DataEntryMode.ComboBox,
        required: true,
        nonEditable: false,
      };

      const columnInfo4 = {
        fieldDisplayName: 'keyQuantityType',
        fieldName: 'keyQuantityType',
        dataType: DataType.String,
        format: '',
        align: 'left',
        width: '19%',
        rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength),
        required: true,
        nonEditable: false,
      };
      component.columnInfos.push(<any>columnInfo4);

      component.itemRow.collections.formulas = undefined;

      const keyQuantityType = new KeyQuantityType();
      keyQuantityType.id = '1';
      keyQuantityType.name = 'abc';
      component.itemRow.collections.keyQuantityTypes = [keyQuantityType];

      component.itemRow.item.keyQuantityType = '5';
      component.initFromInputs();
      fixture.detectChanges();

      component.itemRow.item.keyQuantityType = 'abc';
      component.initFromInputs();
      fixture.detectChanges();
      const entry = component.dataEntryLogics.find((entry) => entry.id === 'item:1:keyQuantityType');
      expect(entry.value).toEqual('abc');
    });
  });

  describe('initFromUpdated', () => {
    it('should initialize updated subscription and handle item updates when updated$ emits', () => {
      component.updated$ = undefined;
      component.initFromUpdated();
      expect(component.updated$).toBeUndefined();

      const updatedItem = new ItemUpdate<Item>();
      component.updated$ = new Observable();
      //let spy = jest.spyOn(component.updated$, 'subscribe');
      updatedItem.item = component.item as Item; //new Item();

      updatedItem.item.description = descriptionText;
      updatedItem.item.code = 'abc123';
      updatedItem.item.id = '1';

      // updatedItem.item = component.itemRow.item;
      component.updated$ = of(updatedItem);
      component.initFromUpdated();

      component.updated$ = throwError('Error');
      component.initFromUpdated();

      updatedItem.item = new Item();
      updatedItem.fieldName = FieldPath.nameof<Item>('code');
      // updatedItem.item = component.itemRow.item;

      component.updated$ = of(updatedItem);

      component.initFromUpdated();

      updatedItem.item.isTaxable = true;
      component.dataEntryLogics[0].isCustomCheckBoxChecked = true;
      updatedItem.fieldName = 'isTaxable';
      component.initFromUpdated();
      expect(component.dataEntryLogics[0].isCustomCheckBoxChecked).toBeTruthy();

      //jest.spyOn(component.updated$,'subscribe').mockReturnValue(throwError("error"));
    });
  });

  describe('onFocus', () => {
    it('should emit true when focused and false when focus is lost', () => {
      const spy = jest.spyOn(component.focusChanged, 'emit');
      component.onFocus();
      expect(spy).toHaveBeenCalledWith(true);
      expect(spy).toHaveBeenCalledTimes(1);

      component.onFocusOut();
      expect(spy).toHaveBeenCalledWith(false);
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe('validateItemCodeOnKey', () => {
    it('should return true when item code is valid and false when it exceeds max length or contains control characters', () => {
      expect(component.validateItemCodeOnKey()).toBeTruthy();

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
  });

  describe('validateItemCodeOnBlur', () => {
    it('should return false when code is empty or exceeds limits, and true when valid, when validating on blur', () => {
      component.logicItemCode.textInputLogic = new TextInputLogic();
      component.logicItemCode.textInputLogic.setValueDirect('');
      expect(component.validateItemCodeOnBlur()).toBe(false);

      component.logicItemCode.textInputLogic.setValueDirect('new');
      expect(component.validateItemCodeOnBlur()).toBe(true);

      component.logicItemCode.textInputLogic.setValueDirect('Largest name value to test MAximum Length');
      expect(component.validateItemCodeOnBlur()).toBe(false);

      component.logicItemCode.textInputLogic.setValueDirect('new1');
      const item = new ItemVM();
      component.testItemUniqueItemCode = { isUnique: (item, value: 'new') => false };
      expect(component.validateItemCodeOnBlur()).toBe(true);

      component.logicItemCode.textInputLogic.setValueDirect('new');
      component.logicItemCode.textInputLogic.setInitialValue('hi');
      expect(component.validateItemCodeOnBlur()).toBe(undefined);

      component.logicItemCode.textInputLogic.setValueDirect('/^[^\x7F\x00-\x1F]*$/');
      expect(component.validateItemCodeOnBlur()).toBe(false);
    });
  });

  describe('defaultValueFromDataType', () => {
    it('should return correct default value for each data type when called', () => {
      expect(component.defaultValueFromDataType(DataType.Number)).toBe(0);
      expect(component.defaultValueFromDataType(DataType.Boolean)).toBe(false);
      expect(component.defaultValueFromDataType(DataType.Object)).toBe(undefined);
      expect(component.defaultValueFromDataType(DataType.Array)).toBe('');
    });
  });

  describe('costTypeSelectedIds', () => {
    it('should return empty array when cost types are undefined or empty, and return selected ids when item has costs', () => {
      expect(component.costTypeSelectedIds(undefined).length).toBe(0);
      expect(component.costTypeSelectedIds([]).length).toBe(0);

      const mockCostTypes = CostTypeTemplates.getMockCostTypes();
      const costItem = new CostItem();
      costItem.costType = mockCostTypes[0];
      component.itemRow.item.costItemsByCode = { [mockCostTypes[0].code]: costItem };

      const result = component.costTypeSelectedIds(mockCostTypes);
      expect(result).toContain(mockCostTypes[0].id);
      expect(result.length).toBe(1);
    });
  });

  describe('valueChanged', () => {
    // TODO: Fix
    xit('should publish changes to parent', () => {
      const helper = new TestHelper(fixture.debugElement);
      const nameof = <T>(name: keyof T) => name;
      let fieldName = nameof<Item>('description');

      // logic.dataChanged will try to save the data
      component.itemService = new MockCostLibraryItemService() as unknown as CostLibraryItemService;

      component.fieldChanged.subscribe((fg: { itemRow: ItemRow; item: Item; values: Object }) => {
        if (fieldName) {
          expect(fg.values['fieldName'] === 'id' ? 'code' : fg.values['fieldName']).toEqual(fieldName);
        } else {
          expect(fg.values['fieldName']).toEqual(field);
        }
      });

      fixture.detectChanges();

      component.dataEntryLogics.forEach((logic) => {
        if (logic.dataEntryInfo.fieldName === fieldName) {
          const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
          const newValue = logic.textInputLogic.value + '1'; // change the existing value
          logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
        }
      });

      fieldName = nameof<Item>('code');

      // logic.dataChanged will try to save the data
      component.itemService = new MockCostLibraryItemService() as unknown as CostLibraryItemService;
      component.itemRow.item.code = undefined;

      fixture.detectChanges();

      component.dataEntryLogics.forEach((logic) => {
        if (logic.dataEntryInfo.fieldName === fieldName) {
          const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
          const newValue = logic.textInputLogic.value + '1'; // change the existing value
          logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
        }
      });

      component.itemRow.item.code = 'abc123';
      component.dataEntryLogics.forEach((logic) => {
        if (logic.dataEntryInfo.fieldName === fieldName) {
          const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
          const newValue = logic.textInputLogic.value + '1'; // change the existing value
          logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
        }
      });

      fieldName = nameof<Item>('formulaId');
      // logic.dataChanged will try to save the data
      fixture.detectChanges();

      component.dataEntryLogics.forEach((logic) => {
        if (logic.dataEntryInfo.fieldName === fieldName) {
          const id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
          const newValue = logic.textInputLogic === undefined ? '' : logic.textInputLogic.value + '1'; // change the existing value
          logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
        }
      });

      const field = ItemFieldNames.costTypes;
      fieldName = undefined;
      component.itemRow.item.code = 'abc123';

      // logic.dataChanged will try to save the data
      fixture.detectChanges();

      component.dataEntryLogics.forEach((logic) => {
        if (logic.dataEntryInfo.fieldName === field) {
          let id = ItemFormItemRowComponent.generateElementId(component.itemRow, fieldName);
          const newValue = []; // change the existing value
          logic.dataChanged(logic.id, logic.dataEntryInfo.fieldName, logic.dataEntryInfo.dataType, newValue);
        }
      });
    });

    it('should invoke valueChanged callback and handle field changes for cost types, wbs, formulas and estimate items', () => {
      // COVERAGE_ONLY
      component['valueChanged']('1', ItemFieldNames.costTypes, DataType.Array, ['Labor', 'Material']);
      component['valueChanged']('1', ItemFieldNames.wbsTypes, DataType.Array, ['Minor', 'JobCostPhase']);
      component['valueChanged']('1', FieldPath.nameof<Item>('takeoffUnit'), DataType.String, 'sqft');
      component['valueChanged']('1', FieldPath.nameof<Item>('formulaId'), DataType.String, '123');
      component['valueChanged']('1', FieldPath.nameof<Item>('keyQuantityType'), DataType.String, 'abc');

      const formula = new Formula();
      formula.id = '1';
      formula.name = '123';
      component.itemRow.collections.formulas = [formula];
      component['valueChanged']('1', FieldPath.nameof<Item>('formulaId'), DataType.String, '123');
      component['valueChanged']('1', FieldPath.nameof<Item>('imageId'), DataType.String, '12');

      component.item.code = undefined;
      component['valueChanged']('1', FieldPath.nameof<Item>('code'), DataType.String, 'abc');

      const keyQuantityType = new KeyQuantityType();
      keyQuantityType.id = 'a';
      keyQuantityType.name = 'abc';
      component.itemRow.collections.keyQuantityTypes = [keyQuantityType];

      // Use right type, but not object, or type info wil be lost!
      const item = new Item();
      component.itemRow.item = item;
      item.id = '1';
      ((item.code = 'abc'),
        (item.formulaId = '123'),
        (item.keyQuantityType = 'abc'),
        (item.description = 'Hello there'),
        (item.takeoffUnit = 'each'),
        (item.memo = 'memo'),
        (item.imageName = 'testUrl'),
        (item.imageId = '1'),
        (item.isTaxable = true),
        (item.costs = {}),
        (item.wbsItemsByCode = {}));

      component.itemRow.item.wbsItemsByCode = { '101': new WbsItemEst('1', '2') };
      component['valueChanged']('1', 'description', DataType.String, 'Something completely different');

      component.itemRow.item = new EstimateItem(new Estimate('1', 'estimate'), '1');
      const costItem = new CostItem();
      costItem.unit = 'sqft';
      costItem.costType = new CostType();
      costItem.unitCost = 0;

      component['valueChanged']('1', 'costItemsByCode.labor.unit', DataType.String, 'cm');
    });
  });

  describe('showSnackbar', () => {
    it('should call snackbar service show with correct message and type when called', () => {
      component.itemRow = undefined;
      expect(component.item).toBeUndefined();

      const snackBar = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackBar, 'show');

      component.showSnackbar('test', SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        'Assemblies',
        SnackbarEntryMessageType.Error,
        'test',
        SnackbarEntryActionType.None
      );
    });
  });

  describe('costItemAdd', () => {
    it('should add cost items for estimate item and register in data entry logics when cost type is added', () => {
      const costType = new CostType();
      costType.id = '1';
      costType.name = 'labor';
      costType.code = '111';

      updateSpy.mockReturnValue(throwError('error') as any);
      component.costItemAdd(costType);

      const mockCostTypes = CostTypeTemplates.getMockCostTypes();
      component.itemRow.item = new EstimateItem('1', '111');
      component.itemRow.item.code = '101';
      component.itemRow.item.description = 'estimate 1';
      component.itemRow.item['estimate'] = new Estimate('1');
      component.ngOnChanges({
        itemRow: new SimpleChange(undefined, component.itemRow, true),
        updated$: new SimpleChange(undefined, mockCostTypes, true),
      });
      component.costItemAdd(costType);
      component.initFromInputs();
      expect(component.dataEntryLogics[1].showPlaceHolders).toBe(false);

      component.itemRow.item = new Item();
      component.itemRow.item.code = '101';
      component.itemRow.item.description = 'item 1';
      // component.ngOnChanges({
      //   itemRow: new SimpleChange(undefined, component.itemRow, true),
      //   updated$: new SimpleChange(undefined, mockCostTypes, true)
      // })
    });
  });

  describe('wbsTypeSelectedIds', () => {
    it('should return selected wbs type ids based on item wbs items when wbs types are configured', () => {
      const item = new Item();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.code = '101';
      wbs.name = 'wbs';
      wbs.parentWbsItem = undefined;
      const wbsTypeDto = { id: '1', code: '101', name: 'wbs' } as WbsTypeDto;
      wbs.wbsType = new WbsType(wbsTypeDto);
      wbs.wbsType.wbsHierarchy = new WbsHierarchy();
      wbs.wbsType.wbsHierarchy.id = '1';

      const id = ItemFormItemRowComponent.generateElementId(undefined, '');
      item.wbsItemsByCode = { wbs: wbs };
      expect(component.wbsTypeSelectedIds(item)).toEqual([]);

      component.itemRow.collections.wbsTypes.push(new WbsType(wbsTypeDto));
      expect(component.wbsTypeSelectedIds(item).length).toEqual(1);
    });
  });

  describe('costItemRemove', () => {
    it('should not show snackbar when cost item remove succeeds and show nothing when item is an estimate item', () => {
      const snackbarService = TestBed.inject(SnackbarService);

      const snackBarSpy = jest.spyOn(snackbarService, 'show');

      component.itemRow.item = new EstimateItem('1', '111');
      component.itemRow.item.code = '101';
      component.itemRow.item.description = 'estimate 1';
      component.itemRow.item['estimate'] = new Estimate('1');

      component.costItemRemove(new CostType());
      updateSpy.mockReturnValue(of({}) as any);

      component.costItemRemove(new CostType());
      expect(snackBarSpy).not.toHaveBeenCalled();
    });
  });

  describe('parseItemIdFromElementId', () => {
    it('should parse item id and field name from generated element id when id is well-formed', () => {
      let id = ItemFormItemRowComponent.generateElementId({ id: 'hello' }, 'name');

      expect(ItemFormItemRowComponent.parseItemIdFromElementId(id)).toBe('hello');
      expect(ItemFormItemRowComponent.parseFieldNameFromElementId(id)).toBe('name');
    });

    it('should return empty strings when element id does not match expected format', () => {
      expect(ItemFormItemRowComponent.parseItemIdFromElementId('not-an-item-id')).toBe('');
      expect(ItemFormItemRowComponent.parseFieldNameFromElementId('not-an-item-id')).toBe('');
    });
  });

  beforeAll(() => {
    const unit1 = UnitWithCode.createBasic('sqft', 'sqft', 'Area', 'Length^2');
    const unit2 = UnitWithCode.createBasic('metre', 'metre', 'Length', 'Length');
    const unit3 = UnitWithCode.createBasic('ft', 'ft', 'Length', 'Length');
    repositoryByKeyForUnits.add(unit1);
    repositoryByKeyForUnits.add(unit2);
    repositoryByKeyForUnits.add(unit3);
  });

  describe('canConvertUnits', () => {
    it('should return true when units are in same dimension and false when incompatible units are compared', () => {
      expect(component.canConvertUnits('ft', 'metre')).toBe(true);
      expect(component.canConvertUnits('sqft', 'metre')).toBe(false);
      expect(component.canConvertUnits('ft', 'ft')).toBe(true);
    });
  });

  describe('getFormulasForSelect', () => {
    it('should filter formulas by compatible units and prepend a none option when called with takeoff unit set', () => {
      const formula1 = { id: 'f1', name: 'f1', unit: 'ft' } as Formula;
      const formula2 = { id: 'f2', name: 'f2', unit: 'metre' } as Formula;
      const formula3 = { id: 'f3', name: 'f3', unit: 'sqft' } as Formula;

      component.itemRow.item.takeoffUnit = 'ft';

      let result = component.getFormulasForSelect([formula1, formula2, formula3]);
      expect(result.length).toBe(3); //2 + none
      expect(result[0].name).toBe(component.noneItemText); // none formula at index 0

      component.itemRow.item.takeoffUnit = 'sqft';

      result = component.getFormulasForSelect([formula1, formula2, formula3]);
      expect(result.length).toBe(2); // 1 + none
      expect(result[0].name).toBe(component.noneItemText); // none formula at index 0
      expect(result[1].id).toBe('f3');
    });
  });

  describe('formulaWasSelected', () => {
    it('should return empty string when none formula is selected and formula id when valid formula is selected', () => {
      const formula1 = { id: '', name: '(none)', unit: '' } as Formula;
      const formula2 = { id: 'f2', name: 'f2', unit: 'metre' } as Formula;
      const logic = component.dataEntryLogics.find((del) => del.dataEntryInfo.fieldName === 'formulaId');

      component.noneItemText = '(None)';
      logic.textInputLogic.setValueDirect(component.noneItemText);
      let result = component.formulaWasSelected(formula1);
      expect(result).toBe('');
      expect(logic.textInputLogic.value).toBe('');

      result = component.formulaWasSelected(formula2);
      expect(result).toBe('f2');
    });
  });
});
