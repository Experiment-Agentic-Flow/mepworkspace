import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade, WbsItemsFacade, WbsEntities, WbsEntity } from '@hcworkspace/twine-persist';
import { WbsComponent } from './wbs.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { WbsItemsContainerComponent } from '../../components/wbses/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from '../../components/wbses/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../../components/wbses/wbs-settings/wbs-settings.component';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { WbsSettingsLevelComponent } from '../../components/wbses/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

export const wbsItemsFacadeStub = <any>{
  get allWbsItems$() {
    return of([]);
  },
  get getUpdated$() {
    return of([]);
  },

  loadAll() { },
  clearUpdatedWbsItem() { }
};

fdescribe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;
  let wbses: any[] = new Array<WbsEntities>();
  let allWbses: any[] = new Array<WbsEntities>();
  let allWbseVM: EditingWbsRow[] = [];
  let allWbsTypeDtos: WbsTypeDto[] = [];
  let newWbs: WbsVM[] = [];

  let wbs = new WbsTypeDto();
  wbs.id = '1';
  wbs.parentWorkBreakDownTypeId = null;
  wbs.name = 'test 1';
  wbs.lastModified = new Date();
  wbs.lastModifiedBy = "user 1"
  allWbsTypeDtos.push(wbs);

  wbs = new WbsTypeDto();
  wbs.id = '2';
  wbs.parentWorkBreakDownTypeId = '1';
  wbs.name = 'test 2';
  wbs.lastModified = new Date();
  wbs.lastModifiedBy = "user 2"
  allWbsTypeDtos.push(wbs);

  // wbs hierarchy
  wbs = new WbsTypeDto();
  wbs.id = '3';
  wbs.parentWorkBreakDownTypeId = '1';
  wbs.name = 'test 3';
  wbs.lastModified = new Date();
  wbs.lastModifiedBy = "user 3"
  allWbsTypeDtos.push(wbs);

  let wb = new WbsVM();
  wb.id = '1';
  wb.name = "WbsVM 1";
  wb.lastModifiedBy = "user 1";
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '1';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '2';
  wb.name = "WbsVM 2";
  wb.lastModifiedBy = "user 2";
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '2';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '3';
  wb.name = "WbsVM 3";
  wb.lastModifiedBy = "user 3";
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '3';
  newWbs.push(wb);

  let entity:WbsEntity={
      id:'1',
      name:'WbsEntity 1',
      code:'001',
      created: new Date(),
      cretaedBy:'User 1',
      lastModified:new Date(),
      lastModifiedBy:'User 1',
      libraryId:'Library 1',
      parentWorkBreakDownId:'1',
      quantity:'1',
      unit:'meter',
      workBreakDownTypeId:'1'
  };

  wbses.push(entity);
  beforeEach(async(() => {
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
      loadAllSystemWbses() { },
      updateWbsType(id: string, patch: JsonPatch) { },
      clearWbsTypeUpdateError() { },
      clearUpdatedWbsType() { },

      get getSelectedWbsTypes$() {
        return of([]);
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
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
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryService },

      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsComponent);
    component = fixture.componentInstance;
    allWbses = allWbsTypeDtos.map(wbsTypeDto => WbsTypeVM.fromDto(wbsTypeDto));
    component.wbsHierarchies = allWbsTypeDtos.filter(f => f.parentWorkBreakDownTypeId != null);
    component.wbsTypeData = allWbsTypeDtos.find(f => f.parentWorkBreakDownTypeId == null);
    allWbseVM = newWbs.map(wbsvm => EditingWbsRow.fromWbsVM(wbsvm));
    component.allWbses = [...allWbseVM];
    fixture.detectChanges();
  });

  // it('should create', () => {
  //   component.wbsTypeData = new Array<WbsTypeDto>();
  //   let wbs = new WbsTypeDto();
  //   wbs.id = "1";
  //   wbs.name = "panelWbsTypes 1";
  //   wbs.parentWorkBreakDownTypeId = null;
  //   component.wbsTypeData.push(wbs);
  //   expect(component).toBeTruthy();
  // });

  // it('Should be able to Add level', () => {
  //   component.wbses = new Array<EditingWbsRow>();
  //   let wbs = new EditingWbsRow();
  //   wbs.wbs = new WbsVM();
  //   wbs.editingWbsRowParent = new EditingWbsRow();
  //   wbs.isExpanded = true;
  //   component.wbses.push(wbs);

  //   component.wbsHierarchies = new Array<WbsTypeVM>();
  //   let wbHhier = new WbsTypeVM();
  //   wbHhier.id = "1";
  //   wbHhier.name = "panelWbsTypes 1";
  //   component.wbsHierarchies.push(wbHhier);
  //   component.addLevel();
  //   expect(component.wbses.length).toBe(2);
  // });

  // it('Should form WBS hierarchy', () => {
  //   component.wbsHierarchies = new WbsTypeVM();
  //   component.wbsHierarchies.id = "1";
  //   component.wbsHierarchies.name = "panelWbsTypes 1";

  //   let result = component.formWbses(wbses);
  //   expect(result.length).toBe(5);
  // });

  // it('Should be able to Open Settings', () => {
  //   component.wbsHierarchies = new WbsTypeVM();
  //   component.wbsHierarchies.id = "1";
  //   component.wbsHierarchies.name = "panelWbsTypes 1";

  //   component.wbsTypeData = new WbsTypeVM();
  //   component.wbsTypeData.id = "1";
  //   component.wbsTypeData.name = "panelWbsTypes 1";
  //   component.settingsPanel = new SidePanelComponent();
  //   let date: DateTimeFormats;
  //   let state: Store<WbsItemsPartialState>;
  //   let transloco: TranslocoService;
  //   component.wbsSettingsPanel = new WbsSettingsComponent(date, systemWbsesFacadeStub, wbsItemsFacadeStub, costLibrariesFacadeStub, transloco);
  //   component.openSettings();
  //   expect(component.settingsPanel.show).toBeTruthy();
  // });

  // it('Should be able to close settings', () => {
  //   component.onCloseSettings();
  //   expect(component.showSettings).toBeFalsy();
  // });

  // it('Should Set breadcrumbs', () => {
  //   component.setBreadcrumbs('breadcrumb');
  //   expect(component.breadcrumbItems.length).toBe(2);
  // });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - getSelectedWbsTypes', () => {
    let systemwbsesFacade = TestBed.get(SystemwbsesFacade);
    let selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getSelectedWbsTypes$', 'get');
    selectedWbsTypes.and.returnValue(of([...allWbsTypeDtos]));
    component.ngOnInit();
    expect(component.wbsHierarchies.length).toBe(2);
  });

  it('should check ngOnInit calls - getUpdated', () => {
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.name = 'test 1';

    let systemwbsesFacade = TestBed.get(SystemwbsesFacade);
    let selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getUpdated$', 'get');
    selectedWbsTypes.and.returnValue(of(wbs));
    component.ngOnInit();
    expect(component.wbsTypeData.id).toBe(wbs.id);
    expect(component.wbsTypeData.name).toBe(wbs.name);
  });

  it('undefined wbs type data', () => {
    component.wbsTypeData = undefined;
    component.ngOnInit();
    expect(component.wbsTypeData).toBe(undefined);
  });

  it('should be able to Add level', () => {
    component.wbses = new Array<EditingWbsRow>();
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.editingWbsRowParent = new EditingWbsRow();
    wbs.isExpanded = true;
    component.wbses.push(wbs);

    component.addLevel();
    expect(component.wbses.length).toBe(2);
  });

  it('should not add level if wbs has error', () => {
    EditingWbsRow.errorId = '404';
    component.hasWbsError;
    component.addLevel();
    expect(component.hasWbsError).toBe(true);
  });

  it('Should form WBS hierarchy', () => {
    let result = component.formWbses(allWbses);
    expect(result.length).toBe(3);
  });

  // TODO: Revisit for code coverage
  xit('Should form WBS hierarchy with parent wbs', () => {
    let parentWbs = new EditingWbsRow();
    parentWbs.wbs = new WbsVM();
    parentWbs.wbs.id = '1';
    parentWbs.wbs.name="WbsVM 1";
    parentWbs.wbs.lastModifiedBy="user 1";
    parentWbs.wbs.lastModified=new Date();
    parentWbs.wbs.parentWorkBreakDownId='1';
    parentWbs.levelNo = 1;
    component.formWbes(wbses, parentWbs);
  });

  it('Should open settings panel', () => {
    component.settingsPanel = new SidePanelComponent();
    component.openSettings();
    expect(component.showSettings).toBe(true);
  });

  it('Should close settings panel', () => {
    component.onCloseSettings();
    expect(component.showSettings).toBe(false);
  });

  it('else part for open settings panel', () => {
    component.settingsPanel = undefined;
    component.openSettings();
    expect(component.showSettings).toBe(false);
  });

  it('should check ngOnInit calls - getUpdated', () => {
    let wbs = new WbsTypeDto();
    wbs.id = undefined;
    wbs.name = 'test 1';

    let systemwbsesFacade = TestBed.get(SystemwbsesFacade);
    let selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getUpdated$', 'get');
    selectedWbsTypes.and.returnValue(of(wbs));
    component.ngOnInit();
    expect(component.wbsTypeData.id).not.toBe(wbs.id);
  });
});
