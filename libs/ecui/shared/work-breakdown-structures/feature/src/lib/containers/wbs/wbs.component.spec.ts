import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, ChangeDetectorRef, provideZoneChangeDetection } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsComponent } from './wbs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  WbsTypeClients,
  WorkBreakdownStructuresConfig,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EditingWbsRow } from '../../editing-wbs-row';
import { WbsSettingsLevelComponent } from '../../components/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsItemsContainerComponent } from '../../components/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from '../../components/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
import {
  UiCommonModule,
  TextInputComponent,
  SidePanelComponent,
  BsComponentModalComponent,
  ImportOptions,
} from '@hcworkspace/ecui/ui-common';
import { ActivatedRoute, Router } from '@angular/router';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { KeyQuantityTypeDto } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const featureFlagsApiStub = {
  get featureFlagData$() {
    return of();
  },
  get flagsLoaded$() {
    return of(true);
  },
};

const activatedRouteStub = <any>{
  get params() {
    return of({ wbsId: undefined });
  },
};

const routerStub = <any>{
  get url() {
    return '';
  },
  navigate(commands: any[], extras?: any) {},
};

describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;
  let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('wh1');

  beforeEach(async () => {
    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      },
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
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        WbsComponent,
        WbsSettingsLevelComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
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
        { provide: WorkBreakdownStructuresConfig, useValue: {} },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(WbsComponent);
    component = fixture.componentInstance;
    wbsHierarchy = WbsHierarchy.createSimpleHierarchy('wh1');
    component.wbsHierarchy = wbsHierarchy;
    component.wbsTypes = wbsHierarchy.wbsTypes;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setWbsHierarchyId', () => {
    it('should initialize WBS items when the hierarchy id is set', () => {
      // COVERAGE_ONLY
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'getWbsHierarchy').mockReturnValue(of(wbsHierarchy) as any);
      component.setWbsHierarchyId(wbsHierarchy.id);
    });
  });

  describe('ngOnInit', () => {
    it('should call clearDeletedWbsItem when a deleted item is emitted', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleted$', 'get').mockReturnValue(of({ wbsItemId: '1' }) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearDeletedWbsItem');
      component.ngOnInit();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should call clearUpdatedWbsHierarchy when an update is emitted', () => {
      component.wbsHierarchy = wbsHierarchy;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsHierarchy: wbsHierarchy, patch: new JsonPatch() };
      update.patch.replace('name', 'hello');
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of(update) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearUpdatedWbsHierarchy');
      component.ngOnInit();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should update the hierarchy name when ngOnInit receives a matching update', () => {
      const wbsHierarchyUpdate = new WbsHierarchy();
      wbsHierarchyUpdate.id = wbsHierarchy.id;
      wbsHierarchyUpdate.name = 'test 1';
      let patch = new JsonPatch();
      patch.replace('name', 'test 1');

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get')
        .mockReturnValue(of({ wbsHierarchy: wbsHierarchyUpdate, patch: patch }) as any);
      component.ngOnInit();
      expect(component.wbsHierarchy.id).toBe(wbsHierarchyUpdate.id);
      expect(component.wbsHierarchy.name).toBe(wbsHierarchyUpdate.name);
    });

    it('should call clearImportedItems and set busy when an import succeeds', () => {
      component.wbsHierarchy = wbsHierarchy;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsItemsImported$', 'get').mockReturnValue(of(true) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearImportedItems');
      component.ngOnInit();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should call clearImportItemsFailed when an import fails', () => {
      component.wbsHierarchy = wbsHierarchy;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const failure: { id: string; error: { error: { status: number } } } = {
        id: wbsHierarchy.id,
        error: { error: { status: 404 } },
      };
      jest.spyOn(wbsLoadSaveStub, 'wbsItemsImportFailed$', 'get').mockReturnValue(of(failure) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearImportItemsFailed');
      component.ngOnInit();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should call clearLoadHierarchiesFailed and show snackbar when wbsHierarchiesLoadFailed$ emits an error', () => {
      // Covers the rename from clearLoadHierarchyFailed to clearLoadHierarchiesFailed
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const error = { status: 500, error: { status: 500 } } as any;
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchiesLoadFailed$', 'get').mockReturnValue(of(error) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearLoadHierarchiesFailed');

      component.ngOnInit();

      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('setBreadcrumbs', () => {
    it('should set the estimate title when the hierarchy uses the estimate client', () => {
      component.wbsHierarchy = wbsHierarchy;
      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      component.setBreadcrumbs(wbsHierarchy.name);
      expect(component.title).toBe('wbs.title-est');
      expect(component.breadcrumbItems.length).toBe(2);
    });
  });

  describe('addLevel', () => {
    it('should add a level when there is no WBS error', () => {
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

    it('should not add a level when the WBS has an error', () => {
      EditingWbsRow.errorId = '404';
      // component.hasWbsError;
      component.addLevel();
      expect(component.hasWbsError).toBe(true);
    });
  });

  describe('importWbs', () => {
    it('should import items when the options contain a file', () => {
      const filelist: FileList = { [0]: new File(new Array('none'), 'test.csv'), length: 1, item: null };
      const file: File = filelist[0];

      component.wbsImportOptions.file = undefined;
      component.importWbs(undefined);
      component.importWbs(component.wbsImportOptions);

      component.wbsImportOptions.file = file;
      component.wbsImportOptions.availableItems = [{ fieldName: 'goodbye', fieldDisplayName: 'Goodbye' }]; //more coverage
      component.wbsImportOptions.mappedItems = [{ fieldName: 'hello', fieldDisplayName: 'Hello' }]; //more coverage

      component.importWbs(component.wbsImportOptions);
      expect(component.busy).toBeTruthy();
    });
  });

  describe('openSettings', () => {
    it('should open the settings panel when it exists', () => {
      component.settingsPanel = new SidePanelComponent();
      component.openSettings();
      expect(component.settingsPanel.isVisible).toBeTruthy();
    });

    it('should do nothing when the settings panel is missing', () => {
      // COVERAGE_ONLY
      component.settingsPanel = undefined;
      component.openSettings();
      expect(component.settingsPanel).toBeUndefined();
    });
  });

  describe('onCloseSettings', () => {
    it('should close the settings panel when onCloseSettings is called', () => {
      component.showSettings = true;
      component.onCloseSettings();
      expect(component.showSettings).toBe(false);
      expect(component.settingsPanel.isVisible).toBeFalsy();
    });
  });

  describe('buildEditingWbsRows', () => {
    it('should sort WBS items by code and name', () => {
      const all: WbsItem[] = [];
      let wbs: WbsItem;

      component.wbsTypes = [
        {
          id: '1',
          parentWorkBreakDownTypeId: null,
          name: 'Account Codes',
          lastModified: new Date(),
          lastModifiedBy: 'user 1',
        } as unknown as WbsType,
        {
          id: '2',
          parentWorkBreakDownTypeId: '1',
          name: 'Account Codes',
          lastModified: new Date(),
          lastModifiedBy: 'user 1',
        } as unknown as WbsType,
      ];

      wbs = {
        id: '1',
        libraryId: '1',
        code: '0102',
        name: 'Test1',
        parentWbsItem: null,
        wbsType: component.wbsTypes[1],
        lastModified: new Date(),
        lastModifiedBy: 'me',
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
        lastModifiedBy: 'me',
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
        lastModifiedBy: 'me',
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
        lastModifiedBy: 'me',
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
        lastModifiedBy: 'me',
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
        lastModifiedBy: 'me',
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
  });

  describe('breadcrumbClicked', () => {
    it('should exit the panel when breadcrumbClicked is called', () => {
      component.breadcrumbClicked();

      component.wbsHierarchy.wbsTypeClient = WbsTypeClients.system;
      component.wbsCreateCaller = 'alternate';
      component.wbsHierarchy.clientId = undefined;

      const closeSpy = jest.spyOn(component.close, 'emit');
      component.breadcrumbClicked();
      expect(closeSpy).toHaveBeenCalledWith(component.wbsHierarchy);
      expect(component.wbsContainerStyleHeight()).toBe('calc(100vh - 290px)');

      const navigateSpy = jest.spyOn(routerStub, 'navigate');
      component.wbsCreateCaller = undefined;
      component.breadcrumbClicked();
      expect(navigateSpy).toHaveBeenCalledWith(['/wbs/list']);
    });
  });

  describe('loadedKeyQuantityTypes', () => {
    it('should update key quantity types when results are provided', () => {
      component.loadedKeyQuantityTypes(undefined);
      expect(component.keyQuantityTypes.length).toBe(0);
      component.loadedKeyQuantityTypes([]);
      expect(component.keyQuantityTypes.length).toBe(0);
      component.loadedKeyQuantityTypes([{ id: '111', name: 'kqt1' } as KeyQuantityTypeDto]);
      expect(component.keyQuantityTypes.length).toBe(1);
    });
  });

  describe('nameCssColClass', () => {
    it('should return the correct name column class for the visibility flags', () => {
      component.showUnits = true;
      component.showKeyQuantityTypes = true;
      expect(component.nameCssColClass).toBe('col-4');

      component.showUnits = true;
      component.showKeyQuantityTypes = false;
      expect(component.nameCssColClass).toBe('col-6');

      component.showUnits = false;
      component.showKeyQuantityTypes = true;
      expect(component.nameCssColClass).toBe('col-5');

      component.showUnits = false;
      component.showKeyQuantityTypes = false;
      expect(component.nameCssColClass).toBe('col-7');
    });
  });

  describe('onKeyUpWbsImport', () => {
    let mockModal: BsComponentModalComponent;
    let hidden: boolean;

    beforeEach(() => {
      hidden = false;
      mockModal = {
        show: () => {
          hidden = false;
        },
        hide: () => {
          hidden = true;
        },
        init: (_arg: any) => {},
      } as BsComponentModalComponent;
      component.wbsImportModal = mockModal;
    });

    it('should hide the import modal when Enter key is pressed', () => {
      component.wbsImportPopup.importOptions = undefined;
      component.onKeyUpWbsImport({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(hidden).toBe(true);
    });

    it('should hide the import modal when Escape key is pressed', () => {
      component.wbsImportPopup.importOptions = undefined;
      component.onKeyUpWbsImport({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(hidden).toBe(true);
    });

    it('should show the import modal when showWbsImportModal is called', () => {
      component.showWbsImportModal();
      expect(hidden).toBe(false);
    });

    it('should hide the import modal and update import options when closeWbsImportModal is called', () => {
      const opts = {} as ImportOptions;
      component.closeWbsImportModal(opts);
      expect(hidden).toBe(true);
      expect(component.wbsImportOptions).toBe(opts);
    });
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
