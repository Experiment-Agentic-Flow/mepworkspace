import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CostTypeRowComponent } from './cost-type-row.component';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { CostTypeTableComponent } from '../../../containers/cost-type/cost-type.component';
import { TestHelper } from '../../../../test/TestHelper';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { CostTypeSettingsComponent } from '../../cost-types/cost-type-settings/cost-type-settings.component'
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { NonCostTypesDeletedPipe, EditingCostTypeRow } from './editing-cost-type-row';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostTypeTemplate, CostTypeTemplates } from './cost-type-templates';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from '../../../common/snackbar/SnackbarEntry';
import { BaseModalData } from '../../../common/modals/bs-base-modal';

describe('CostTypeRowComponent', () => {
  let component: CostTypeRowComponent;
  let fixture: ComponentFixture<CostTypeRowComponent>;
  let costTypeService: CosttypeService;
  let allCostTypes: EditingCostTypeRow[] = [];
  let allCostTypeDtos: CostTypeDto[] = [];
  let costTypesTemplates: CostTypeTemplate[] = [];

  //All CostType
  let costType = new CostTypeDto();
  costType.id = '1',
    costType.code = "",
    costType.name = "Labor",
    costType.order = 1,
    costType.iconName = "user",
    costType.lastModified = undefined,
    costType.quantityAdjustmentMethod = 1,
    costType.costAdjustmentMethod = 1,
    costType.conversionFlags = 0,
    costType.displayNameCode = "Crew",
    costType.displayNameConversion = "Productivity",
    costType.displayNameConversionAdjusted = "Productivity - Adjusted",
    costType.displayNameQuantity = "Hours",
    costType.displayNameQuantityAdjustment = "Factor",
    costType.displayNameQuantityAdjustmentMethod = "",
    costType.displayNameQuantityAdjusted = "Hours - Adjusted",
    costType.displayNameUnit = "Productivity Unit",
    costType.displayNameRate = "Rate",
    costType.displayNameCostAdjustment = "Adjustment",
    costType.displayNameCostAdjustmentMethod = "",
    costType.displayNameRateAdjusted = "Rate - Adjusted",
    costType.displayNameUnitCost = "Unit Cost",
    costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted",
    costType.displayNameTotal = "Total",
    costType.displayNameTotalAdjusted = "Total - Adjusted",
    costType.displayNameGrossUnitCost = "Gross Unit Cost",
    costType.displayNameGrossTotal = "Gross Total",
    allCostTypeDtos.push(costType);

  costType = new CostTypeDto();
  costType.id = '2',
    costType.code = "",
    costType.name = "Equipment",
    costType.order = 2,
    costType.iconName = "equipment_cost",
    costType.lastModified = undefined,
    costType.quantityAdjustmentMethod = 1,
    costType.costAdjustmentMethod = 1,
    costType.conversionFlags = 0,
    costType.displayNameCode = "Fleet",
    costType.displayNameConversion = "Productivity",
    costType.displayNameConversionAdjusted = "Productivity - Adjusted",
    costType.displayNameQuantity = "Hours",
    costType.displayNameQuantityAdjustment = "Factor",
    costType.displayNameQuantityAdjustmentMethod = "",
    costType.displayNameQuantityAdjusted = "Hours - Adjusted",
    costType.displayNameUnit = "Productivity Unit",
    costType.displayNameRate = "Rate",
    costType.displayNameCostAdjustment = "Adjustment",
    costType.displayNameCostAdjustmentMethod = "",
    costType.displayNameRateAdjusted = "Rate - Adjusted",
    costType.displayNameUnitCost = "Unit Cost",
    costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted",
    costType.displayNameTotal = "Total",
    costType.displayNameTotalAdjusted = "Total - Adjusted",
    costType.displayNameGrossUnitCost = "Gross Unit Cost",
    costType.displayNameGrossTotal = "Gross Total",
    allCostTypeDtos.push(costType);

  costType = new CostTypeDto();
  costType.id = '3';
  costType.name = 'Material';
  costType.order = 3;
  allCostTypeDtos.push(costType);

  let newCostType1 = new EditingCostTypeRow();
  newCostType1.costType = new CostTypeVM();
  newCostType1.costType.id = undefined;
  newCostType1.costType.name = 'Other';
  newCostType1.isCreateSave = false;
  newCostType1.pendingRestore = false;
  allCostTypes.push(newCostType1);

  allCostTypes = allCostTypeDtos.map(costTypeDto => {
    let costTypeVM = new CostTypeVM();
    costTypeVM.loadFromDto(costTypeDto);
    costTypeVM.pendingDelete = false;
    costTypeVM.pendingDuplicate = false;
    costTypeVM.isDeleted = false;
    return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
  });

  let newCostType = new EditingCostTypeRow();
  newCostType.costType = new CostTypeVM();
  newCostType.isCreateSave = false;
  allCostTypes.push(newCostType);
  const patch = new JsonPatch();

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      get createdId$() {
        return of([]);
      },
      get error$() {
        return of([]);
      },
      get updateError$() {
        return of([]);
      },
      get duplicatedCostTypeId$() {
        return of([]);
      },
      loadAllCostTypes() { },
      createCostType: (costType: CostTypeDto) => { },
      editCostType: () => { },
      clearCostTypeEditError: () => { },
      deleteCostType: (id: string) => { },
      duplicateCostType: (costType: CostTypeDto) => { },
      restoreCostType: (id: string) => { },
      hardDeleteCostType: (id: string) => { },
    };

    const costTypeServiceStub = <any>{
      getExisitingCostTypeData(costType: any) { return of([]); }
    }

    TestBed.configureTestingModule({
      declarations: [
        CostTypeRowComponent,
        CostTypeSettingsComponent,
        CostTypeTableComponent,
        NonCostTypesDeletedPipe
      ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({}), TwineCommonModule],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
      { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costtypes" } },
      { provide: CosttypeService, useFactory: () => costTypeServiceStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeRowComponent);
    component = fixture.componentInstance;
    costTypeService = TestBed.get(CosttypeService);
    component.costType = new EditingCostTypeRow();
    component.allCostTypes = allCostTypes;
    var costType = new CostTypeVM();
    costType.pendingDelete = true;
    component.costType.costType = costType;
    component.setCostType = allCostTypes[1];
    component.setAllCostTypes = allCostTypes;
    component.setDivCostTypeRow = document.createElement('div');
    component.costTypesTemplates = [];
    component.costTypesTemplates = CostTypeTemplates.getTemplates();
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not create cost category w/o name', () => {
    component.costType.nameLogic.value = '';
    component.validateNameBlur();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldIsRequired');
  });

  it('should not create cost category with less than 3 char length', () => {
    component.costType.nameLogic.value = 'AB';
    component.validateNameBlur();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['cost-type-more-menu']);
  });

  it('should not create cost category name with more than 35 characters', () => {
    // Entered 36 characters
    component.costType.nameLogic.value = 'abcdefghijklmnopqrstuvwxyz1234567abc';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
    expect(component.costType.nameLogic.errorCode).toBe('FieldDataError_FieldMustBeFewerChars');
  });

  it('should not allow undefined values', () => {
    component.setCostType = undefined;
    component.setAllCostTypes = undefined;
    component.setDivCostTypeRow = undefined;

    expect(component.costType).toBeDefined();
    expect(component.allCostTypes).toBeDefined();
    expect(component.costType.divCostTypeRow).toBeDefined();
  });

  it('should perform delete ct check', () => {
    //new ct delete
    component.setCostType = newCostType;
    spyOn(component.onNewRowDelete, 'emit');
    component.onMoreMenuItem(MoreKeys.Duplicate);
    expect(component.onNewRowDelete.emit).not.toHaveBeenCalled();
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.isDisabled).toBeFalsy();
    expect(component.onNewRowDelete.emit).toHaveBeenCalled();

    // existing ct delete
    component.setCostType = allCostTypes[0];
    let costTypeFacade = TestBed.get(CosttypesFacade);
    spyOn(costTypeFacade, 'deleteCostType');
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.costType.pendingDelete).toBeTruthy();
    expect(costTypeFacade.deleteCostType).toHaveBeenCalled();
  });

  it('should focus out of cost type field', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Material';

    component.onCostTypeFocusOut();
    fixture.detectChanges();
    expect(component.comboBoxCostType.isError).toBeTruthy();
  });

  it('should create new cost type', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    let template = allCostTypeDtos.find(x => x.id === '1');

    component.costType.costTypeTemplate = template;
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Material';

    let costTypeFacade = TestBed.get<CosttypesFacade>(CosttypesFacade);
    const newService = spyOn(costTypeService, 'getExisitingCostTypeData').and.returnValue(of(undefined));

    const costTypeDto = component.costType.toCostTypeVM().toDto();
    CostTypeTemplates.copyTemplate(costTypeDto, component.costType.costTypeTemplate);
    const createFacadeSpy = spyOn(costTypeFacade, 'createCostType').and.returnValue(costTypeDto);
    const restoreFacade = spyOn(costTypeFacade, 'restoreCostType');

    component.saveOrUpdate();
    expect(createFacadeSpy).toHaveBeenCalled();
    expect(newService).toHaveBeenCalled();
    expect(restoreFacade).not.toHaveBeenCalled();
  });

  it('should revert existing cost type while adding new cost type', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    let template = allCostTypeDtos.find(x => x.id === '1');

    component.costType.costTypeTemplate = template;
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Labor';

    let costTypeFacade = TestBed.get<CosttypesFacade>(CosttypesFacade);
    const newService = spyOn(costTypeService, 'getExisitingCostTypeData').and.returnValue(of(template));
    component.saveOrUpdate();
    expect(newService).toHaveBeenCalled();
  })

  it('should change the cost type field', () => {
    component.templateComboBoxChanged(component.costTypesTemplates[0].id);
    fixture.detectChanges();
    expect(component.costTypesTemplates[0].order).toBe(1);
  });

  it('should show the snackbar', () => {
    component.showSnackbar('CostTypeComponent_CostTypeDeleted', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    let data = allCostTypes.find(ct => ct.costType.id === '1');
    component.showSnackbar('CostTypeComponent_CostTypeDeleted', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo, data);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('save or update', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    let template = allCostTypeDtos.find(x => x.id === '1');
  
    component.costType.costTypeTemplate = template;
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Material';
 
    let costTypeFacade = TestBed.get<CosttypesFacade>(CosttypesFacade);
    const newService = spyOn(costTypeService, 'getExisitingCostTypeData').and.returnValue(of(undefined));

    const costTypeDto = component.costType.toCostTypeVM().toDto();
    CostTypeTemplates.copyTemplate(costTypeDto, component.costType.costTypeTemplate);
    const createFacadeSpy = spyOn(costTypeFacade, 'createCostType').and.returnValue(costTypeDto);
    const restoreFacade = spyOn(costTypeFacade, 'restoreCostType');

    component.saveOrUpdate();
    expect(createFacadeSpy).toHaveBeenCalled();
    expect(newService).toHaveBeenCalled();
    expect(restoreFacade).not.toHaveBeenCalled();
  });

  it('should revert existing cost type', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    let template = allCostTypeDtos.find(x => x.id === '1');
  
    component.costType.costTypeTemplate = template;
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Labor';
 
    let costTypeFacade = TestBed.get<CosttypesFacade>(CosttypesFacade);
    const newService = spyOn(costTypeService, 'getExisitingCostTypeData').and.returnValue(of(template));
    component.saveOrUpdate();
    expect(newService).toHaveBeenCalled();
  })

  it('templateComboBoxChanged', () => {
    component.templateComboBoxChanged(component.costTypesTemplates[0].id);
    fixture.detectChanges();
    expect(component.costTypesTemplates[0].order).toBe(1);
  });

  it('should show the snackbar', () => {
    component.showSnackbar('CostTypeComponent_CostTypeDeleted', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    let data = allCostTypes.find(ct => ct.costType.id === '1');
    component.showSnackbar('CostTypeComponent_CostTypeDeleted', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo, data);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('applyChanges - Update CT', () => {
    const costType1: CostTypeDto = {
      id: "1",
      code: "",
      name: "Labor",
      order: 1,
      iconName: "user",
      lastModified: undefined,
      quantityAdjustmentMethod: 1,
      costAdjustmentMethod: 1,
      conversionFlags: 0,
      displayNameCode: "Crew",
      displayNameConversion: "Productivity",
      displayNameConversionAdjusted: "Productivity - Adjusted",
      displayNameQuantity: "Hours",
      displayNameQuantityAdjustment: "Factor",
      displayNameQuantityAdjustmentMethod: "",
      displayNameQuantityAdjusted: "Hours - Adjusted",
      displayNameUnit: "Productivity Unit",
      displayNameRate: "Rate",
      displayNameCostAdjustment: "Adjustment",
      displayNameCostAdjustmentMethod: "",
      displayNameRateAdjusted: "Rate - Adjusted",
      displayNameUnitCost: "Unit Cost",
      displayNameUnitCostAdjusted: "Unit Cost - Adjusted",
      displayNameTotal: "Total",
      displayNameTotalAdjusted: "Total - Adjusted",
      displayNameGrossUnitCost: "Gross Unit Cost",
      displayNameGrossTotal: "Gross Total",
    }
    const allCostTypes = [costType1];
    const facadeStub = TestBed.get(CosttypesFacade);
    component.costType.nameLogic.value = 'test';
    component.costType.costType.loadFromDto(costType1);

    const updateCostTypeSpy = spyOn(facadeStub, 'editCostType');
    component.applyChanges()
    expect(updateCostTypeSpy).toHaveBeenCalled();
  });
  
  it('should validate duplicate cost type name', () => {
    component.costType = new EditingCostTypeRow();
    component.costType.costType = new CostTypeVM();
    let template = allCostTypeDtos.find(x => x.id === '1');

    component.costType.costTypeTemplate = template;
    component.costType.costType.id = undefined;
    component.costType.nameLogic.value = 'Labor';

    component.allCostTypes = allCostTypes;
    component.costType.costType.loadFromDto(allCostTypeDtos[1]);
    component.validateNameBlur();
    expect(component.costType.nameLogic.errorCode).toBeTruthy();
  });

  it('showCostTypeCantChangeModal', () => {
    const data = new BaseModalData();
    component.showCostTypeCantChangeModal();
    expect(component.costTypeCantChangeModal.show).toBeTruthy();
  });

  it('showCostCategoryCantChangeModal', () => {
    const data = new BaseModalData();
    component.showCostCategoryCantChangeModal();
    expect(component.costCategoryCantChangeModal.show).toBeTruthy();
  });
});
