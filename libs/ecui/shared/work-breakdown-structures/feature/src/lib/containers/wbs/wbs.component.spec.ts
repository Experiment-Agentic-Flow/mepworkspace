import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, ChangeDetectorRef } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsComponent } from './wbs.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  EditingWbsRow,
  WbsTypeClients,
  WorkBreakdownStructuresConfig,
  WbsLoadSaveService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsSettingsLevelComponent } from '../../components/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsItemsContainerComponent } from '../../components/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from '../../components/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
//import { EstimateService, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule, TextInputComponent, SidePanelComponent, BsComponentModalComponent, ImportOptions } from '@hcworkspace/ecui/ui-common';
import { ActivatedRoute, Router } from '@angular/router';
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { KeyQuantityTypeDto} from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { KeyQuantityTypeServiceStub } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service.spec';
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const featureFlagsApiStub = {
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

const routerStub = <any>{
    get url() { return ''},
    navigate(commands: any[], extras?: any) { }
};


describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;
  let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("wh1");

  beforeEach(async() => {
    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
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
        { provide: Store },
        WbsLoadSaveServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: {} },
        { provide: CostLibraryService },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        //{ provide: EstimateService, useFactory: () => estimateServiceStub },
        KeyQuantityTypeServiceStub.provide(),
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: WorkBreakdownStructuresConfig, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsComponent);
    component = fixture.componentInstance;
    wbsHierarchy = WbsHierarchy.createSimpleHierarchy("wh1");
    component.wbsHierarchy = wbsHierarchy;
    component.wbsTypes = wbsHierarchy.wbsTypes;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should setWbsHierarchyId', () => {

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOn(wbsLoadSaveStub, 'getWbsHierarchy').and.returnValue(of(wbsHierarchy) as any);
    component.setWbsHierarchyId(wbsHierarchy.id);
  });

  it('should deleteWbsItemSucceeded', () => {
    const spy = spyOn(component, 'deleteWbsItemSucceeded').and.callThrough();

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsItemDeleted$', 'get').and.returnValue(of("1") as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should wbsHierarchyWasUpdated', () => {
    const spy = spyOn(component, 'wbsHierarchyWasUpdated').and.callThrough();
    component.wbsHierarchy = wbsHierarchy;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const update = {wbsHierarchy: wbsHierarchy, patch: new JsonPatch()};
    update.patch.replace("name", "hello");

    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').and.returnValue(of(update) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should importSucceeded', () => {
    const spy = spyOn(component, 'importSucceeded').and.callThrough();
    component.wbsHierarchy = wbsHierarchy;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);

    spyOnProperty(wbsLoadSaveStub, 'wbsItemsImported$', 'get').and.returnValue(of(true) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should importFailed', () => {
    const spy = spyOn(component, 'importFailed').and.callThrough();
    component.wbsHierarchy = wbsHierarchy;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const failure: {id: string, error: { error: { status: number}}} = { id: wbsHierarchy.id, error: { error: { status: 404}} }
    spyOnProperty(wbsLoadSaveStub, 'wbsItemsImportFailed$', 'get').and.returnValue(of(failure) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should setBreadcrumbs for estimate wbs', () => {
    component.wbsHierarchy = wbsHierarchy;
    wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
    component.setBreadcrumbs(wbsHierarchy.name);
    expect(component.title).toBe("wbs.title-est");
  });

  it('should check ngOnInit calls - wbsHierarchyUpdated', () => {
    const wbsHierarchyUpdate = new WbsHierarchy();
    wbsHierarchyUpdate.id = wbsHierarchy.id;
    wbsHierarchyUpdate.name = "test 1";
    let patch = new JsonPatch();
    patch.replace("name", "test 1")

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').and.returnValue(of({wbsHierarchy: wbsHierarchyUpdate, patch: patch}) as any);
    component.ngOnInit();
    expect(component.wbsHierarchy.id).toBe(wbsHierarchyUpdate.id);
    expect(component.wbsHierarchy.name).toBe(wbsHierarchyUpdate.name);
  });

/*
  it('undefined wbs type data', () => {
    component.wbsHierarchy = undefined;
    component.ngOnInit();
    expect(component.wbsHierarchy).toBe(undefined);
  });
*/
  it('should be able to Add level', () => {
    component.wbsTypes = [new WbsType()];
    component.wbsRows = new Array<EditingWbsRow>();
    const wbsItem = new WbsItem();
    const wbsItemParent = new WbsItem();

    const wbs = new EditingWbsRow(wbsItem);
    wbs.editingWbsRowParent = new EditingWbsRow(wbsItemParent);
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
    component.wbsImportOptions.availableItems = [{ fieldName: "goodbye", fieldDisplayName: "Goodbye"}]; //more coverage
    component.wbsImportOptions.mappedItems = [{ fieldName: "hello", fieldDisplayName: "Hello"}]; //more coverage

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
/*
  it('Should focus on error element if close settings panel has error', () => {
    allWbseVM[0].codeLogic.errorCode = 'code has error';
    // allWbseVM[0].codeLogic.hasError;
    // allWbseVM[0].wbsHasError;

    component.allWbsRows[0] = allWbseVM[0];
    component.onCloseSettings();
    expect(component.settingsPanel.isVisible).toBeFalsy();
  });
*/
  it('else part for open settings panel', () => {
    component.settingsPanel = undefined;
    component.openSettings();
    expect(component.settingsPanel).toBeUndefined();
  });
/*
  it('should check ngOnInit calls - wbsHierarchyUpdated', () => {
    const wbs = new WbsHierarchy();
    wbs.id = undefined;
    wbs.name = 'test 1';

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSave);
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').and.returnValue(of({wbsHierarchy: wbs}) as any);

    component.ngOnInit();
    expect(component.wbsHierarchy.id).not.toBe(wbs.id);
  });
*/
  it('should sort the wbs items', () => {
    const all: WbsItem[] = [];
    let wbs: WbsItem;

    component.wbsTypes = [
      ({
        id: '1',
        parentWorkBreakDownTypeId: null,
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsType,
      ({
        id: '2',
        parentWorkBreakDownTypeId: '1',
        name: 'Account Codes',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as unknown) as WbsType
    ];

    wbs = {
      id: '1',
      libraryId: '1',
      code: '0102',
      name: 'Test1',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    wbs = {
      id: '2',
      libraryId: '1',
      code: '0101',
      name: 'Test2',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    wbs = {
      id: '3',
      libraryId: '1',
      code: '010A',
      name: 'Test3',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    wbs = {
      id: '4',
      libraryId: '1',
      code: '0103',
      name: 'Test4',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    wbs = {
      id: '5',
      libraryId: '1',
      code: '',
      name: 'Test6',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    wbs = {
      id: '6',
      libraryId: '1',
      code: '',
      name: 'Test5',
      parentWbsItem: null,
      wbsType: component.wbsTypes[1],
      lastModified: new Date(),
      lastModifiedBy: 'me'
      // createdBy: 'me',
      // created: new Date()
    } as WbsItem;
    all.push(wbs);

    component.wbsTypes[1].wbsItems = all;

    //We are testing if this function sorts correctly.
    //This function is called from ngOnInit.
    component.wbsRows = component.buildEditingWbsRows([component.wbsTypes[1]], 0, undefined);
    
    //sorting by code then name, this is the order we should get:
    expect(component.wbsRows[0].wbs.id).toBe('6');
    expect(component.wbsRows[1].wbs.id).toBe('5');
    expect(component.wbsRows[2].wbs.id).toBe('3');
    expect(component.wbsRows[3].wbs.id).toBe('2');
    expect(component.wbsRows[4].wbs.id).toBe('1');
    expect(component.wbsRows[5].wbs.id).toBe('4');
  });
/*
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
*/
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
/*
  it('should disable level button', () => {
    allWbseVM[0].codeLogic.errorCode = 'code has error';
    component.allWbsRows[0] = allWbseVM[0];
    component.addLevel();
    expect(component.hasWbsError).toBe(true);
  });
*/
  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
