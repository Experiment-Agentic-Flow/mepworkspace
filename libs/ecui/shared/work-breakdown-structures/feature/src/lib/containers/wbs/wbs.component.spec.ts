import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, ChangeDetectorRef } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { SystemwbsesFacade, CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsComponent } from './wbs.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  WbsDto,
  Wbs as WbsVM,
  WbsType as WbsTypeVM,
  WbsTypeDto,
  EditingWbsRow,
  WbsItemsFacade,
  WbsTypeClients,
  WorkBreakdownStructuresConfig,
  WbsType,
  Wbs,
  WbsTypeService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsSettingsLevelComponent } from '../../components/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsItemsContainerComponent } from '../../components/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from '../../components/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
//import { EstimateService, MEPEstimateDto } from '@twineworkspace/twineui/estimates/data-access';
import { UiCommonModule, TextInputComponent, SidePanelComponent, BsComponentModalComponent, ImportOptions } from '@hcworkspace/ecui/ui-common';
import { ActivatedRoute } from '@angular/router';
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { KeyQuantityTypeDto } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/dto/keyquantitytype";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { KeyQuantityTypeServiceStub } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service.spec";
import { KeyQuantityType } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype';

export const wbsItemsFacadeStub = <any>{
  get allWbsItems$() {
    return of([]);
  },
  get getUpdated$() {
    return of([]);
  },
  get deletedWbsItem$() {
    return of();
  },

  //selectWbsTypes() {},
  loadAll() {},
  clearUpdatedWbsItem() {},
  clearWbsItemsState() {}
};

const wbsTypeServiceStub = <any>{
  addHierarchy(wbsTypes: WbsTypeDto[]) {
    return of(wbsTypes);
  },
  getWbsTypesByRootWorkBreakDownTypeId(id: string) {
    return of([]);
  },

};

const licenseFacadeStub = {
  get featureFlagData$() { return of({ Twine_KeyQuantityTypes: true, Twine_WBSQuantities: true }) },
  get flagsLoaded$() { return of(true) }
};

// const estimateServiceStub = <any>{
//   getById(id: string) {
//     return of({ id: id });
//   }
// };

const activatedRouteStub = <any>{
  get params() { return of({ wbsId: undefined }) }
};

describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;
  let allWbses: any[] = new Array<WbsDto>();
  let allWbseVM: EditingWbsRow[] = [];
  const allWbsTypeDtos: WbsTypeDto[] = [];
  const newWbs: WbsVM[] = [];

  let wbs = {
    id: '1',
    parentWorkBreakDownTypeId: null,
    name: 'test 1',
    lastModified: new Date(2019, 1, 5),
    lastModifiedBy: 'user 1',
    wbsTypeClient: WbsTypeClients.estimate,
    clientId: '10'
  } as WbsTypeDto;
  allWbsTypeDtos.push(wbs);

  wbs = {
    id: '2',
    parentWorkBreakDownTypeId: '1',
    name: 'test 2',
    lastModified: new Date(),
    lastModifiedBy: 'user 2',
    wbses: [
      {
        id: '1',
        code: 'code 1',
        name: 'c wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '2',
        code: 'code 2',
        name: 'b wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '3',
        code: 'code',
        name: 'a wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '4',
        code: '',
        name: 'e wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '5',
        code: '',
        name: 'f wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '6',
        code: '',
        name: 'd wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '6',
        code: '',
        name: 'd wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 2'
      } as WbsDto
    ]
  } as WbsTypeDto;
  allWbsTypeDtos.push(wbs);

  // wbs hierarchy
  wbs = {
    id: '3',
    parentWorkBreakDownTypeId: '2',
    name: 'test 3',
    lastModified: new Date(2019, 1, 2),
    lastModifiedBy: 'user 3',
    wbses: [
      {
        id: '3',
        code: 'code 1',
        name: 'test wbs',
        parentWorkBreakDownId: '1',
        workBreakDownTypeId: '3',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '4',
        code: 'code 2',
        name: 'test wbs 1',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '3',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '5',
        code: 'code 5',
        name: 'test wbs 2',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '6',
        code: 'code 4',
        name: 'test wbs 3',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '7',
        code: '',
        name: 'test wbs 8',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '8',
        code: '',
        name: 'test wbs 9',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '7',
        code: '',
        name: 'test wbs 7',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto,
      {
        id: '8',
        code: '',
        name: 'test wbs 7',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsDto
    ]
  } as WbsTypeDto;
  allWbsTypeDtos.push(wbs);

  let wb = new WbsVM();
  wb.id = '1';
  wb.name = 'WbsVM 1';
  wb.lastModifiedBy = 'user 1';
  wb.lastModified = new Date(2019, 2, 5);
  wb.parentWorkBreakDownId = '1';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '2';
  wb.name = 'WbsVM 2';
  wb.lastModifiedBy = 'user 2';
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '1';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '3';
  wb.name = 'WbsVM 3';
  wb.lastModifiedBy = 'user 3';
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '2';
  newWbs.push(wb);

  beforeEach(async() => {
    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      }
    };

    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get updateError$() {
        return of([]);
      },
      //selectWbsTypes() {},
      loadAllSystemWbses() {},
      updateWbsType(id: string, patch: JsonPatch) {},
      clearImportedItems() {},
      clearWbsTypeUpdateError() {},
      clearUpdatedWbsType() {},

      get getSelectedWbsTypes$() {
        return of([]);
      },

      importItems(id: string, formData: FormData) {},
      get itemsImported$() {
        return of(true);
      },
      get error$() {
        return of({ status: 405 });
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsSettingsLevelComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: CostLibraryConfig, useValue: {} },
        { provide: CostLibraryService },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        //{ provide: EstimateService, useFactory: () => estimateServiceStub },
        KeyQuantityTypeServiceStub.provide(),
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: WorkBreakdownStructuresConfig, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsComponent);
    component = fixture.componentInstance;
    allWbses = allWbsTypeDtos.map(wbsTypeDto => WbsTypeVM.fromDto(wbsTypeDto));
    component.wbsTypes = allWbsTypeDtos
      .filter(dto => ! WbsTypeDto.isHierarchyWbsType(dto))
      .map(dto => WbsType.fromDto(dto));
    component.wbsHierarchy = WbsType.fromDto(allWbsTypeDtos.find(dto => WbsTypeDto.isHierarchyWbsType(dto)));
    allWbseVM = newWbs.map(wbsvm => EditingWbsRow.fromWbsVM(wbsvm));
    component.allWbsRows = [...allWbseVM];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  xit('should check ngOnInit calls - getSelectedWbsTypes', () => {
    // const estimate = new MEPEstimateDto();
    // estimate.id = '10';
    // estimate.name = 'test';
    // estimate.customPayload = '{"projectSize":"3000","unitId":"m2"}';

    // const esSvc = TestBed.inject(EstimateService);
    // const spy = spyOn(esSvc, 'getById').and.returnValue(of(estimate));

    const systemwbsesFacade = TestBed.inject(SystemwbsesFacade);
    const selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getSelectedWbsTypes$', 'get');
    selectedWbsTypes.and.returnValue(of([...allWbsTypeDtos]) as any);
    component.ngOnInit();
    expect(component.wbsTypes.length).toBe(2);
    //expect(spy).toHaveBeenCalled();
    selectedWbsTypes.and.returnValue(
      of([
        {
          id: '1',
          parentWorkBreakDownTypeId: null,
          name: 'test 1',
          lastModified: new Date(),
          lastModifiedBy: 'user 1'
        } as WbsTypeDto,
        {
          id: '2',
          parentWorkBreakDownTypeId: '1',
          name: 'test 2',
          lastModified: new Date(),
          lastModifiedBy: 'user 2'
        } as WbsTypeDto
      ]) as any
    );

    spyOnProperty(TestBed.inject(ActivatedRoute), 'params').and.returnValue(of({wbsId: '1'}) as any);
    component.ngOnInit();
    expect(component.wbsTypes.length).toBe(1);
    expect(component.wbsRows.length).toBe(1);

    component.wbsTypeId = '1';
    component.ngOnInit();

    component.wbsHierarchy = undefined;
    selectedWbsTypes.and.returnValue(of([]) as any);
    component.ngOnInit();
    expect(component.wbsTypes.length).toBe(1);
    expect(component.wbsRows.length).toBe(1);
    expect(component.wbsHierarchy).toBeUndefined();
  });

  xit('should check ngOnInit calls - getSelectedWbsTypes 1', () => {
    const wbs = new WbsVM();
    wbs.workBreakDownTypeId = component.wbsTypes[0].id;
    wbs.parentWorkBreakDownId = null;
    wbs.wbsType = component.wbsTypes[0];

    const wbsVM = EditingWbsRow.fromWbsVM(wbs);
    wbsVM.codeInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    wbsVM.codeInput.input = { nativeElement: document.createElement('div') } as ElementRef;
    spyOn(EditingWbsRow, 'fromWbsVM').and.returnValue(wbsVM as any);

    const systemwbsesFacade = TestBed.inject(SystemwbsesFacade);
    const selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getSelectedWbsTypes$', 'get');
    selectedWbsTypes.and.returnValue(
      of([
        {
          id: '1',
          parentWorkBreakDownTypeId: null,
          name: 'test 1',
          lastModified: new Date(),
          lastModifiedBy: 'user 1'
        } as WbsTypeDto,
        {
          id: '2',
          parentWorkBreakDownTypeId: '1',
          name: 'test 2',
          lastModified: new Date(),
          lastModifiedBy: 'user 2'
        } as WbsTypeDto
      ]) as any
    );

    component.ngOnInit();
    expect(component.wbsTypes.length).toBe(1);
    expect(component.wbsRows.length).toBe(1);
  });

  it('should selectWbsTypes', () => {
    const wbs = new WbsVM();
    wbs.workBreakDownTypeId = component.wbsTypes[0].id;
    wbs.parentWorkBreakDownId = null;
    wbs.wbsType = component.wbsTypes[0];

    const wbsVM = EditingWbsRow.fromWbsVM(wbs);
    wbsVM.codeInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    wbsVM.codeInput.input = { nativeElement: document.createElement('div') } as ElementRef;
    spyOn(EditingWbsRow, 'fromWbsVM').and.returnValue(wbsVM as any);

    component.selectWbsTypes(
      [
        {
          id: '1',
          parentWorkBreakDownTypeId: null,
          name: 'test 1',
          lastModified: new Date(),
          lastModifiedBy: 'user 1'
        } as WbsTypeDto,
        {
          id: '2',
          parentWorkBreakDownTypeId: '1',
          name: 'test 2',
          lastModified: new Date(),
          lastModifiedBy: 'user 2'
        } as WbsTypeDto
      ]);

    expect(component.wbsTypes.length).toBe(1);
    //expect(component.wbsRows.length).toBe(1);
  });



  it('should check ngOnInit calls - getUpdated', () => {
    const wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.name = 'test 1';

    const systemwbsesFacade = TestBed.inject(SystemwbsesFacade);
    const selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getUpdated$', 'get');
    selectedWbsTypes.and.returnValue(of(wbs) as any);
    component.ngOnInit();
    expect(component.wbsHierarchy.id).toBe(wbs.id);
    expect(component.wbsHierarchy.name).toBe(wbs.name);
  });

  it('undefined wbs type data', () => {
    component.wbsHierarchy = undefined;
    component.ngOnInit();
    expect(component.wbsHierarchy).toBe(undefined);
  });

  it('should be able to Add level', () => {
    component.wbsRows = new Array<EditingWbsRow>();
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.editingWbsRowParent = new EditingWbsRow();
    wbs.isExpanded = true;
    component.wbsRows.push(wbs);

    component.addLevel();
    expect(component.wbsRows.length).toBe(2);
  });

  it('should not add level if wbs has error', () => {
    EditingWbsRow.errorId = '404';
    // component.hasWbsError;
    component.addLevel();
    expect(component.hasWbsError).toBe(true);
  });

  it('should import items', () => {
    const filelist: FileList = { [0]: new File(new Array('none'), 'test.csv'), length: 1, item: null };
    const file: File = filelist[0];

    component.wbsImportOptions.file = undefined;
    component.importWbs(undefined);
    component.importWbs(component.wbsImportOptions);

    component.wbsImportOptions.file = file;
    component.wbsImportOptions.availableFieldDisplayNames = ["goodbye"]; //more coverage
    component.wbsImportOptions.mappedFieldNames = ["hello"]; //more coverage
    component.importWbs(component.wbsImportOptions);
    expect(component.busy).toBeTruthy();
  });

  it('Should open settings panel', () => {
    component.settingsPanel = new SidePanelComponent();
    component.openSettings();
    expect(component.settingsPanel.isVisible).toBeTruthy();
  });

  it('Should close settings panel', () => {
    component.onCloseSettings();
    expect(component.settingsPanel.isVisible).toBeFalsy();
  });

  it('Should focus on error element if close settings panel has error', () => {
    allWbseVM[0].codeLogic.errorCode = 'code has error';
    // allWbseVM[0].codeLogic.hasError;
    // allWbseVM[0].wbsHasError;

    component.allWbsRows[0] = allWbseVM[0];
    component.onCloseSettings();
    expect(component.settingsPanel.isVisible).toBeFalsy();
  });

  it('else part for open settings panel', () => {
    component.settingsPanel = undefined;
    component.openSettings();
    expect(component.settingsPanel).toBeUndefined();
  });

  it('should check ngOnInit calls - getUpdated', () => {
    const wbs = new WbsTypeDto();
    wbs.id = undefined;
    wbs.name = 'test 1';

    const systemwbsesFacade = TestBed.inject(SystemwbsesFacade);
    const selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getUpdated$', 'get');
    selectedWbsTypes.and.returnValue(of(wbs) as any);
    component.ngOnInit();
    expect(component.wbsHierarchy.id).not.toBe(wbs.id);
  });

  it('should sort the wbs items', () => {
    //console.log('hello');
    const all: WbsDto[] = [];
    let wbs: WbsDto;

    component.wbsTypes = [
      ({
        id: '1',
        parentWorkBreakDownTypeId: null,
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsTypeVM,
      ({
        id: '2',
        parentWorkBreakDownTypeId: '1',
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsTypeVM
    ];

    wbs = {
      id: '1',
      libraryId: '1',
      code: '0102',
      name: 'Test1',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    wbs = {
      id: '2',
      libraryId: '1',
      code: '0101',
      name: 'Test2',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    wbs = {
      id: '3',
      libraryId: '1',
      code: '010A',
      name: 'Test3',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    wbs = {
      id: '4',
      libraryId: '1',
      code: '0103',
      name: 'Test4',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    wbs = {
      id: '5',
      libraryId: '1',
      code: '',
      name: 'Test6',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    wbs = {
      id: '6',
      libraryId: '1',
      code: '',
      name: 'Test5',
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsDto;
    all.push(wbs);

    //We are testing if this function sorts correctly.
    //This function is called from ngOnInit.
    component.wbsRows = component.formWbses(all.map(dto => Wbs.fromDto(dto, component.wbsTypes)));
    //added below lines for code coverage
    const wbst = new WbsTypeDto();
    wbs.id = undefined;
    wbs.name = 'test 1';
    wbs.parentWorkBreakDownId = '1';

    const wbsType = [];
    wbsType.push(WbsTypeVM.fromDto(wbst));
    const wbsVM = [];
    wbsVM.push(WbsVM.fromDto(wbs, wbsType));
    WbsVM.buildHierarchy(wbsType, wbsVM);

    // Else part
    wbs.workBreakDownTypeId = undefined;
    wbs.parentWorkBreakDownId = undefined;
    wbsVM.push(WbsVM.fromDto(wbs, wbsType));
    WbsVM.buildHierarchy(wbsType, wbsVM);

    //sorting by code then name, this is the order we should get:
    //component.wbses.forEach(w => console.log(w.code + " " + w.name));
    expect(component.wbsRows[0].wbs.id).toBe('6');
    expect(component.wbsRows[1].wbs.id).toBe('5');
    expect(component.wbsRows[2].wbs.id).toBe('3');
    expect(component.wbsRows[3].wbs.id).toBe('2');
    expect(component.wbsRows[4].wbs.id).toBe('1');
    expect(component.wbsRows[5].wbs.id).toBe('4');
  });

  it('Should call Deleted WBS Item on ngOnInit- deletedWbsItem', () => {
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const deletedWbsItemSpy = spyOnProperty(wbsItemsFacade, 'deletedWbsItem$', 'get');
    deletedWbsItemSpy.and.returnValue(of('1') as any);
    const snackBarSpy = spyOn(component, 'showSnackbar');
    const clearWbsItemsStateSpy = spyOn(wbsItemsFacade, 'clearWbsItemsState');

    component.ngOnInit();
    expect(clearWbsItemsStateSpy).toHaveBeenCalled();
    expect(snackBarSpy).toHaveBeenCalled();
  });

  it('Else part - Should call Deleted WBS Item on ngOnInit- deletedWbsItem', () => {
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const deletedWbsItemSpy = spyOnProperty(wbsItemsFacade, 'deletedWbsItem$', 'get');
    deletedWbsItemSpy.and.returnValue(of(undefined) as any);
    spyOn(component, 'showSnackbar');
    const clearWbsItemsStateSpy = spyOn(wbsItemsFacade, 'clearWbsItemsState');

    component.ngOnInit();
    expect(clearWbsItemsStateSpy).toHaveBeenCalled();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('breadcrumbClicked', () => {
    component.breadcrumbClicked();

    // wbsHierarchy.name='test 1'
    component.wbsHierarchy.wbsTypeClient = WbsTypeClients.system;
    component.wbsCreateCaller = 'alternate';
    component.wbsHierarchy.clientId = undefined;

    const spy1 = spyOn(component.close, 'emit');
    component.breadcrumbClicked();
    expect(spy1).toHaveBeenCalled();
    expect(component.wbsContainerStyleHeight()).toBeDefined();  // Coverage

    component.wbsCreateCaller = undefined;
    component.breadcrumbClicked();
  });

  it('loadedKeyQuantityTypes', () => {
    component.loadedKeyQuantityTypes(undefined);
    expect(component.keyQuantityTypes.length).toBe(0);
    component.loadedKeyQuantityTypes([]);
    expect(component.keyQuantityTypes.length).toBe(0);
    component.loadedKeyQuantityTypes([{id: "111", name: "kqt1"} as KeyQuantityTypeDto]);
    expect(component.keyQuantityTypes.length).toBe(1);
  });

  it('nameCssColClass', () => {

    component.showUnits = true;
    component.showKeyQuantityTypes = true;
    expect(component.nameCssColClass).toBe("col-4");

    component.showKeyQuantityTypes = false;
    expect(component.nameCssColClass).toBe("col-6");

    component.showUnits = false;
    expect(component.nameCssColClass).toBe("col-7");
  });

  it('wbsImportModal', () => {
    let hidden: boolean;
    component.wbsImportModal = { show: () => { hidden = false;}, hide: () => { hidden = true;}, init: (arg: any) => {} } as BsComponentModalComponent;

    hidden = false;
    component.wbsImportPopup.importOptions = undefined;
    component.onKeyUpWbsImport({key: KeyboardEventKey.Enter} as KeyboardEvent);

    expect(hidden).toBe(true);

    hidden = false;
    component.wbsImportPopup.importOptions = undefined;
    component.onKeyUpWbsImport({key: KeyboardEventKey.Escape} as KeyboardEvent);

    expect(hidden).toBe(true);

    component.showWbsImportModal();
    expect(hidden).toBe(false);

    component.closeWbsImportModal({} as ImportOptions);
    expect(hidden).toBe(true);


  });

  it('should assign KQT Name', () => {
    const kqt1 = new KeyQuantityType();
    kqt1.name =  "kqt1";
    kqt1.id =  "1";

    component.keyQuantityTypes = [kqt1];

    const all: WbsDto[] = [];
    let wbs1: WbsDto;
    let wbs2: WbsDto;
    let wbs3: WbsDto;
    
    component.wbsTypes = [
      ({
        id: '1',
        parentWorkBreakDownTypeId: null,
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsTypeVM,
      ({
        id: '2',
        parentWorkBreakDownTypeId: '1',
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsTypeVM
    ];

    wbs1 = {
      id: '1',
      libraryId: '1',
      code: '0102',
      name: undefined,
      parentWorkBreakDownId: null,
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me',
      keyQuantityType: '1'
    } as WbsDto;
    all.push(wbs1);

    wbs2 = {
      id: '2',
      libraryId: '2',
      code: '0103',
      name: undefined,
      parentWorkBreakDownId: '1',
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me',
      keyQuantityType: '1'
    } as WbsDto;
    all.push(wbs2);

    wbs3 = {
      id: '2',
      libraryId: '2',
      code: '0103',
      name: 'code',
      parentWorkBreakDownId: '1',
      workBreakDownTypeId: '2',
      lastModified: new Date(),
      lastModifiedBy: 'me',
      keyQuantityType: ''
    } as WbsDto;
    all.push(wbs3);
    component.wbsRows = component.formWbses(all.map(dto => Wbs.fromDto(dto, component.wbsTypes)));
    expect(component.keyQuantityTypes.length).toBe(1);
    expect(component.wbsRows[0].keyQuantityType).toBe('kqt1');
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
