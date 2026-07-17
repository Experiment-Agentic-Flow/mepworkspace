import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientModule } from '@angular/common/http';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostTypeDto, CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypeService, CosttypesFacade } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  BsComboBoxComponent,
  BsSimpleModalComponent,
  DropdownItem,
  MoreKeys,
  MoreMenuComponent,
  PrimaryButtonComponent,
  TextInputComponent,
  TextInputErrorComponent,
  TextInputLogic,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { CostTypeTableComponent } from '../../containers/cost-type/cost-type.component';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { EditingCostTypeRow } from './editing-cost-type-row';
import { CostTypeRowComponent } from './cost-type-row.component';

describe('CostTypeRowComponent', () => {
  let component: CostTypeRowComponent;
  let fixture: ComponentFixture<CostTypeRowComponent>;
  let costTypeService: CosttypeService;
  let allCostTypes: EditingCostTypeRow[] = [];
  let allCostTypeDtos: CostTypeDto[] = [];
  let newCostType: EditingCostTypeRow;
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();

  beforeEach(async () => {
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
      loadAllCostTypes() {},
      createCostType: () => {},
      editCostType: () => {},
      clearCostTypeEditError: () => {},
      deleteCostType: () => {},
      duplicateCostType: () => {},
      restoreCostType: () => {},
      hardDeleteCostType: () => {},
    };

    const costTypeServiceStub = <any>{
      getExisitingCostTypeData() {
        return of([]);
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        CostTypeRowComponent,
        CostTypeTableComponent,
        MockComponent(MoreMenuComponent),
        BsSimpleModalComponent,
        BsComboBoxComponent,
        TextInputComponent,
        TextInputErrorComponent,
        PrimaryButtonComponent,
        FormatDatePipe,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: Store },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: CosttypeService, useFactory: () => costTypeServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    allCostTypeDtos = [];

    fixture = TestBed.createComponent(CostTypeRowComponent);
    component = fixture.componentInstance;
    costTypeService = TestBed.inject(CosttypeService);

    //All CostType
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = '';
    costType.name = 'Labor';
    costType.order = 1;
    costType.iconName = 'user';
    costType.costCategory = 'labor';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Crew';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '2';
    costType.code = '';
    costType.name = 'Equipment';
    costType.order = 2;
    costType.iconName = 'equipment_cost';
    costType.costCategory = 'equipment';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Piece';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '3';
    costType.name = 'Material';
    costType.order = 3;
    allCostTypeDtos.push(costType);

    const newCostType1 = new EditingCostTypeRow();
    newCostType1.costType = new CostTypeVM();
    newCostType1.costType.id = undefined;
    newCostType1.costType.name = 'Other';
    newCostType1.isCreateSave = false;
    newCostType1.pendingRestore = false;
    allCostTypes.push(newCostType1);

    allCostTypes = allCostTypeDtos.map((costTypeDto) => {
      const costTypeVM = new CostTypeVM();
      costTypeVM.loadFromDto(costTypeDto);
      costTypeVM.isDeleted = false;
      return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
    });

    newCostType = new EditingCostTypeRow();
    newCostType.costType = new CostTypeVM();
    newCostType.isCreateSave = false;
    allCostTypes.push(newCostType);

    component.costType = new EditingCostTypeRow();
    component.allCostTypes = allCostTypes;
    const costTypeVM = new CostTypeVM();
    component.costType.costType = costTypeVM;
    component.costType.pendingDelete = true;
    component.setCostType = allCostTypes[1];
    component.setAllCostTypes = allCostTypes;
    component.setDivCostTypeRow = document.createElement('div');
    component.costTypesTemplates = [];
    component.costTypesTemplates = CostTypeTemplates.getTemplates();
    const getCostTypesTemplates2 = CostTypeTemplates.getTemplates2();
    // TODO: transloco
    const moreMenuItems = new DropdownItem('duplicate');
    moreMenuItems.key = MoreKeys.Duplicate;

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('should have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['cost-type-more-menu'])).toEqual([]);
    });
  });

  describe('validateNameBlur', () => {
    it('should not create cost category w/o name', () => {
      component.costType.nameLogic.value = '';
      component.validateNameBlur();
      expect(component.costType.nameLogic.errorCode).toBeTruthy();
      expect(component.costType.nameLogic.hasError).toBeTruthy();
      expect(component.costType.nameLogic.errorCode).toBe('fieldIsRequired');

      const editingCostTypeRow = new EditingCostTypeRow();
      editingCostTypeRow.costType = new CostTypeVM();
      editingCostTypeRow.costType.id = undefined;
      editingCostTypeRow.costType.name = '';

      component.costType.nameLogic.value = 'Test Name';
      component.costType = editingCostTypeRow;
      component.validateNameBlur();
      expect(component.costType.nameLogic.value).toBe('');

      component.costType.nameLogic.value = 'Test Name 2';
      component.validateNameBlur();
      expect(component.costType.nameLogic.value).toBe('Test Name 2');
    });

    it('should not create cost category with less than 3 char length', () => {
      component.costType.nameLogic.value = 'AB';
      expect(component.costType.nameLogic.validateBlur()).toBeFalsy();
      expect(component.costType.nameLogic.errorCode).toBeTruthy();
      expect(component.costType.nameLogic.errorCode).toBe('fieldMustBeMoreChars');

      component.costType = component.allCostTypes[component.allCostTypes.length - 1];
      component.costType.nameLogic.value = 'AB';
      expect(component.costType.nameLogic.validateBlur()).toBeTruthy();
      expect(component.costType.nameLogic.errorCode).toBe('');
      expect(component.costType.nameLogic.errorCode).toBe('');
    });
  });

  describe('validateNameKey', () => {
    it('should not create cost category name with more than 35 characters', () => {
      // Entered 36 characters
      component.costType.nameLogic.value = 'abcdefghijklmnopqrstuvwxyz1234567abc';
      component.validateNameKey();
      fixture.detectChanges();
      expect(component.costType.nameLogic.errorCode).toBeTruthy();
      expect(component.costType.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('general', () => {
    it('should not allow undefined values', () => {
      component.setCostType = undefined;
      component.setAllCostTypes = undefined;
      component.setDivCostTypeRow = undefined;

      expect(component.costType).toBeDefined();
      expect(component.allCostTypes).toBeDefined();
      expect(component.costType.divCostTypeRow).toBeDefined();

      component.costType = undefined;
      component.setTextCostCategory = undefined;
      expect(component.costType).toBe(undefined);
    });
  });

  describe('onMoreMenuItem', () => {
    it('should emit newRowDelete and hasError when deleting a new cost type, and call deleteCostType for existing cost type', () => {
      //new ct delete
      component.setCostType = newCostType;
      jest.spyOn(component.newRowDelete, 'emit');
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      component.onMoreMenuItem(MoreKeys.Duplicate);
      expect(component.newRowDelete.emit).not.toHaveBeenCalled();
      component.onMoreMenuItem(MoreKeys.Delete);
      expect(component.isDisabled).toBeFalsy();
      expect(component.newRowDelete.emit).toHaveBeenCalledWith(newCostType);
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);

      // existing ct delete
      component.setCostType = allCostTypes[0];
      const costTypeFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypeFacade, 'deleteCostType');
      component.onMoreMenuItem(MoreKeys.Delete);
      expect(component.costType.pendingDelete).toBeTruthy();
      expect(costTypeFacade.deleteCostType).toHaveBeenCalledWith(allCostTypes[0].costType.id);
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);

      component.costType.pendingDelete = true;
      expect(component.isDisabled).toBeTruthy();
    });

    it('should emit the costType id when duplicate menu item is selected', () => {
      component.setCostType = allCostTypes[0];
      const duplicateSpy = jest.spyOn(component.duplicate, 'emit');
      component.onMoreMenuItem(MoreKeys.Duplicate);
      expect(duplicateSpy).toHaveBeenCalledWith(allCostTypes[0].costType.id);
    });
  });

  describe('saveOrUpdate', () => {
    it('should create new cost type', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      const template = allCostTypeDtos.find((x) => x.id === '1');

      component.costType.costTypeTemplate = template;
      component.costType.costType.id = undefined;
      component.costType.nameLogic.value = 'Material';

      const costTypeFacade = TestBed.inject<CosttypesFacade>(CosttypesFacade);
      const newService = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(undefined) as any);

      const costTypeDto = component.costType.toCostTypeVM().toDto();
      CostTypeTemplates.copyTemplate(costTypeDto, component.costType.costTypeTemplate);
      const createFacadeSpy = jest.spyOn(costTypeFacade, 'createCostType');
      const restoreFacade = jest.spyOn(costTypeFacade, 'restoreCostType');

      component.saveOrUpdate();
      expect(createFacadeSpy).toHaveBeenCalled();
      expect(newService).toHaveBeenCalled();
      expect(restoreFacade).not.toHaveBeenCalled();

      component.costType.nameLogic.value = 'AB';
      component.validateNameBlur();
      component.saveOrUpdate();
      expect(component.costType.nameLogic.hasError).toBeTruthy();

      component.costType.nameLogic = new TextInputLogic();
      component.costType.nameLogic.value = 'Other';
      component.validateNameBlur();
      expect(component.costType.nameLogic.errorCode).toBe('');
    });

    it('should revert existing cost type while adding new cost type', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      const template = allCostTypeDtos.find((x) => x.id === '1');

      component.costType.costTypeTemplate = template;
      component.costType.costType.id = '';
      component.costType.nameLogic.value = 'Labor';

      const newService = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(template) as any);
      component.saveOrUpdate();
      expect(newService).toHaveBeenCalled();

      newService.mockReturnValue(throwError('error') as any);
      component.saveOrUpdate();
      expect(newService).toHaveBeenCalled();
    });

    it('should handle service error when getExisitingCostTypeData fails for existing cost type', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      const template = allCostTypeDtos.find((x) => x.id === '1');

      component.costType.costTypeTemplate = template;
      component.costType.costType.id = '';
      component.costType.nameLogic.value = 'Labor';

      const newService = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(template) as any);
      newService.mockReturnValue(throwError('') as any);
      component.saveOrUpdate();
      expect(newService).toHaveBeenCalled();
    });

    it('should call createCostType facade when saving a new cost type with no existing match', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      const template = allCostTypeDtos.find((x) => x.id === '1');

      component.costType.costTypeTemplate = template;
      component.costType.costType.id = undefined;
      component.costType.nameLogic.value = 'Material';

      const costTypeFacade = TestBed.inject<CosttypesFacade>(CosttypesFacade);
      const newService = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(undefined) as any);

      const costTypeDto = component.costType.toCostTypeVM().toDto();
      CostTypeTemplates.copyTemplate(costTypeDto, component.costType.costTypeTemplate);
      const createFacadeSpy = jest.spyOn(costTypeFacade, 'createCostType');
      const restoreFacade = jest.spyOn(costTypeFacade, 'restoreCostType');

      component.saveOrUpdate();
      expect(createFacadeSpy).toHaveBeenCalled();
      expect(newService).toHaveBeenCalled();
      expect(restoreFacade).not.toHaveBeenCalled();
    });

    it('should skip save when isCreateSave is true, and emit newRowDelete on error', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      component.costType.isCreateSave = true;

      component.costType.costTypeTemplate = new CostTypeDto();
      component.costType.costTypeTemplate.id = '1';
      component.costType.originalCostTypeTemplate = new CostTypeDto();
      component.costType.originalCostTypeTemplate.id = '1';
      component.costType.costType.id = '1';
      component.costType.costType.name = '';
      component.costType.nameLogic.value = 'Material';
      fixture.detectChanges();

      const newService1 = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(undefined) as any);
      component.saveOrUpdate();
      expect(newService1).toHaveBeenCalled();
      fixture.detectChanges();

      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      component.costType.isCreateSave = true;
      component.costType.nameLogic.value = 'Name';
      component.costType.costTypeTemplate = new CostTypeDto();
      component.costType.costTypeTemplate.id = '1';
      component.costType.originalCostTypeTemplate = new CostTypeDto();
      component.costType.originalCostTypeTemplate.id = '1';
      component.costType.costType.id = undefined;
      component.costType.costType.name = '';
      component.costType.nameLogic.value = 'Material';
      fixture.detectChanges();

      component.saveOrUpdate();
      expect(component.costType.costTypeTemplate).toBeDefined();
      expect(component.costType.originalCostTypeTemplate).toBeDefined();

      component.costType.isCreateSave = false;
      const errorSpy = jest.spyOn(component.newRowDelete, 'emit');
      newService1.mockReturnValue(throwError('error') as any);
      component.saveOrUpdate();
      expect(errorSpy).toHaveBeenCalledWith(component.costType);
    });

    it('else part for saveOrUpdate', () => {
      // COVERAGE_ONLY
      const template = allCostTypeDtos.find((x) => x.id === '1');
      component.costType.costTypeTemplate = template;
      component.costType.costTypeTemplate.id = '1';
      component.costType.originalCostTypeTemplate = template;
      component.costType.originalCostTypeTemplate.id = '1';
      component.saveOrUpdate();
      expect(component.costType.costTypeTemplate).toBeDefined();
      expect(component.costType.originalCostTypeTemplate).toBeDefined();
    });

    it('should revert existing cost type', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      component.costType.nameLogic.value = 'name';
      const template = allCostTypeDtos.find((x) => x.id === '1');

      component.costType.costTypeTemplate = template;
      component.costType.costType.id = undefined;
      component.costType.nameLogic.value = 'Labor';
      component.costType.costType.name = '';
      const newService = jest.spyOn(costTypeService, 'getExisitingCostTypeData').mockReturnValue(of(template) as any);
      component.saveOrUpdate();
      expect(newService).toHaveBeenCalled();
    });
  });

  describe('applyChanges', () => {
    it('should call editCostType on facade with costTypeDto and patch when applying changes to an existing cost type', () => {
      component.allCostTypes = allCostTypes;
      const facadeStub = TestBed.inject(CosttypesFacade);
      component.costType.nameLogic.value = 'test';
      component.costType.costType.loadFromDto(allCostTypeDtos[1]);

      const template = allCostTypeDtos.find((x) => x.id === '1');
      component.costType.costTypeTemplate = template;
      const costTypeDto = component.costType.toCostTypeVM().toDto();
      CostTypeTemplates.copyTemplate(costTypeDto, component.costType.costTypeTemplate);

      const updateCostTypeSpy = jest.spyOn(facadeStub, 'editCostType');
      component.applyChanges();
      expect(updateCostTypeSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: allCostTypeDtos[1].id }),
        expect.anything()
      );

      component.costType.originalCostTypeTemplate = template;
      component.applyChanges();
      expect(updateCostTypeSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('showCostTypeCantChangeModal', () => {
    it('showCostTypeCantChangeModal', () => {
      // COVERAGE_ONLY
      component.showCostTypeCantChangeModal();
      expect(component.costTypeCantChangeModal.show).toBeTruthy();

      component.costTypeCantChangeModal = undefined;
      component.showCostTypeCantChangeModal();
      expect(component.costTypeCantChangeModal).toBe(undefined);
    });
  });

  describe('showCostCategoryCantChangeModal', () => {
    it('showCostCategoryCantChangeModal', () => {
      // COVERAGE_ONLY
      component.showCostCategoryCantChangeModal();
      expect(component.costCategoryCantChangeModal.show).toBeTruthy();

      component.costCategoryCantChangeModal = undefined;
      component.showCostCategoryCantChangeModal();
      expect(component.costCategoryCantChangeModal).toBe(undefined);
    });
  });

  describe('moreMenuItemsToDisplay', () => {
    it('should return empty array when moreMenuItems is null', () => {
      component.moreMenuItems = null;
      expect(component.moreMenuItemsToDisplay).toEqual([]);
    });

    it('should include duplicate and delete entries when costType can be duplicated and multiple cost types exist', () => {
      const deleteItem = new DropdownItem('delete');
      deleteItem.key = MoreKeys.Delete;
      const duplicateItem = new DropdownItem('duplicate');
      duplicateItem.key = MoreKeys.Duplicate;
      component.moreMenuItems = [deleteItem, duplicateItem];

      // component.costType is allCostTypes[1] from beforeEach: id='2', not new, no error, not pending delete
      component.costType.pendingDelete = false;

      const result = component.moreMenuItemsToDisplay;
      expect(result.some((i) => i.key === MoreKeys.Duplicate)).toBeTruthy();
      expect(result.some((i) => i.key === MoreKeys.Delete)).toBeTruthy();
    });

    it('should not include duplicate entry when costType pendingDelete is true', () => {
      const deleteItem = new DropdownItem('delete');
      deleteItem.key = MoreKeys.Delete;
      const duplicateItem = new DropdownItem('duplicate');
      duplicateItem.key = MoreKeys.Duplicate;
      component.moreMenuItems = [deleteItem, duplicateItem];

      component.costType.pendingDelete = true;

      const result = component.moreMenuItemsToDisplay;
      expect(result.some((i) => i.key === MoreKeys.Duplicate)).toBeFalsy();
    });
  });

  describe('ngOnInit', () => {
    it('should call clearCostTypeEditError and update costTypeTemplate when updateError$ emits a 424 status error matching the current cost type', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      component.costType.costType.id = '1';

      const error: any = {};
      error.costType = new CostTypeVM();
      error.costType.id = '1';
      error.error = '424-error';

      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'updateError$', 'get').mockReturnValue(of(error) as any);
      const spy = jest.spyOn(costTypesFacade, 'clearCostTypeEditError');

      component.ngOnInit();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.costType.costTypeTemplate).toBe(CostTypeTemplates.matchTemplate(error.costType));
    });

    it('should call clearCostTypeEditError but not update costTypeTemplate when updateError$ emits a non-424 status error', () => {
      component.costType = new EditingCostTypeRow();
      component.costType.costType = new CostTypeVM();
      component.costType.costType.id = '1';

      const error: any = {};
      error.costType = new CostTypeVM();
      error.costType.id = '1';
      error.error = '421';

      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'updateError$', 'get').mockReturnValue(of(error) as any);
      const spy = jest.spyOn(costTypesFacade, 'clearCostTypeEditError');

      component.ngOnInit();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onFocus', () => {
    it('on focusing text input with error', () => {
      // COVERAGE_ONLY
      const event = new TextInputComponent(null);
      event.textInput = new TextInputLogic();

      event.textInput.errorCode = 'fieldMustBeFewerChars';

      component.costTypeRowItem = { nativeElement: { scrollIntoView: jest.fn() } } as ElementRef;
      component.onFocus(event);
      expect(component.costTypeRowItem.nativeElement.scrollIntoView).toBeDefined();
    });

    it('on focusing text input with/without error', () => {
      // COVERAGE_ONLY
      const event = new TextInputComponent(null);
      event.textInput = new TextInputLogic();
      event.textInput.errorCode = 'fieldMustBeFewerChars';
      component.costTypeRowItem = undefined;
      component.onFocus(event);

      event.textInput.errorCode = '';
      component.onFocus(event);
      expect(component.costTypeRowItem).toBeUndefined();
    });

    it('else part for costtype row item', () => {
      // COVERAGE_ONLY
      const event = new TextInputComponent(null);
      event.textInput = new TextInputLogic();

      event.textInput.errorCode = 'fieldMustBeFewerChars';
      component.costTypeRowItem = { nativeElement: undefined } as ElementRef;
      component.onFocus(event);
      expect(component.costTypeRowItem.nativeElement).toBeUndefined();
    });
  });
});
