import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, ChangeDetectorRef } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade, WbsItemsFacade, WbsEntities, WbsEntity, WbsTypeEntity } from '@hcworkspace/twine-persist';
import { WbsComponent } from './wbs.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { WbsItemsContainerComponent } from '../../components/wbses/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from '../../components/wbses/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../../components/wbses/wbs-settings/wbs-settings.component';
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
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';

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
  let allWbses: any[] = new Array<WbsEntities>();
  let allWbseVM: EditingWbsRow[] = [];
  let allWbsTypeDtos: WbsTypeEntity[] = [];
  let newWbs: WbsVM[] = [];

  let wbs = { id: '1', parentWorkBreakDownTypeId: null, name: 'test 1', lastModified: new Date(2019, 1, 5), lastModifiedBy: 'user 1' } as WbsTypeEntity;
  allWbsTypeDtos.push(wbs);

  wbs = {
    id: '2', parentWorkBreakDownTypeId: '1', name: 'test 2', lastModified: new Date(), lastModifiedBy: 'user 2', wbses: [
      {
        id: '1',
        code: 'code 1',
        name: 'c wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '2',
        code: 'code 2',
        name: 'b wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '3',
        code: 'code',
        name: 'a wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '4',
        code: '',
        name: 'e wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '5',
        code: '',
        name: 'f wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '6',
        code: '',
        name: 'd wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '6',
        code: '',
        name: 'd wbs',
        parentWorkBreakDownId: null,
        workBreakDownTypeId: '2',
        lastModified: new Date(),
        lastModifiedBy: 'user 2'
      } as WbsEntity
    ]
  } as WbsTypeEntity;
  allWbsTypeDtos.push(wbs);

  // wbs hierarchy
  wbs = {
    id: '3', parentWorkBreakDownTypeId: '2', name: 'test 3', lastModified: new Date(2019, 1, 2), lastModifiedBy: 'user 3', wbses: [
      {
        id: '3',
        code: 'code 1',
        name: 'test wbs',
        parentWorkBreakDownId: '1',
        workBreakDownTypeId: '3',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '4',
        code: 'code 2',
        name: 'test wbs 1',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '3',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '5',
        code: 'code 5',
        name: 'test wbs 2',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '6',
        code: 'code 4',
        name: 'test wbs 3',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '7',
        code: '',
        name: 'test wbs 8',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '8',
        code: '',
        name: 'test wbs 9',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '7',
        code: '',
        name: 'test wbs 7',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity,
      {
        id: '8',
        code: '',
        name: 'test wbs 7',
        parentWorkBreakDownId: '2',
        workBreakDownTypeId: '6',
        lastModified: new Date(),
        lastModifiedBy: 'user 1'
      } as WbsEntity
    ]
  } as WbsTypeEntity;
  allWbsTypeDtos.push(wbs);

  let wb = new WbsVM();
  wb.id = '1';
  wb.name = "WbsVM 1";
  wb.lastModifiedBy = "user 1";
  wb.lastModified = new Date(2019, 2, 5);
  wb.parentWorkBreakDownId = '1';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '2';
  wb.name = "WbsVM 2";
  wb.lastModifiedBy = "user 2";
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '1';
  newWbs.push(wb);

  wb = new WbsVM();
  wb.id = '3';
  wb.name = "WbsVM 3";
  wb.lastModifiedBy = "user 3";
  wb.lastModified = new Date();
  wb.parentWorkBreakDownId = '2';
  newWbs.push(wb);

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - getSelectedWbsTypes', () => {
    let systemwbsesFacade = TestBed.get(SystemwbsesFacade);
    let selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getSelectedWbsTypes$', 'get');
    selectedWbsTypes.and.returnValue(of([...allWbsTypeDtos]));
    component.ngOnInit();
    expect(component.wbsHierarchies.length).toBe(2);

    selectedWbsTypes.and.returnValue(of([
      { id: '1', parentWorkBreakDownTypeId: null, name: 'test 1', lastModified: new Date(), lastModifiedBy: 'user 1' } as WbsTypeEntity,
      { id: '2', parentWorkBreakDownTypeId: '1', name: 'test 2', lastModified: new Date(), lastModifiedBy: 'user 2' } as WbsTypeEntity
    ]));

    component.ngOnInit();
    expect(component.wbsHierarchies.length).toBe(1);
    expect(component.wbses.length).toBe(1);

    component.wbsTypeData = undefined;
    selectedWbsTypes.and.returnValue(of([]));
    component.ngOnInit();
    expect(component.wbsHierarchies.length).toBe(1);
    expect(component.wbses.length).toBe(1);
    expect(component.wbsTypeData).toBeUndefined();
  });

  it('should check ngOnInit calls - getSelectedWbsTypes 1', () => {
    const wbs = new WbsVM();
    wbs.workBreakDownTypeId = component.wbsHierarchies[0].id;
    wbs.parentWorkBreakDownId = null;
    wbs.wbsType = component.wbsHierarchies[0];

    let wbsVM = EditingWbsRow.fromWbsVM(wbs);
    wbsVM.codeInput = new TextInputComponent({ detectChanges: () => { } } as ChangeDetectorRef);
    wbsVM.codeInput.input = { nativeElement: document.createElement('div') } as ElementRef;
    spyOn(EditingWbsRow, 'fromWbsVM').and.returnValue(wbsVM);

    let systemwbsesFacade = TestBed.get(SystemwbsesFacade);
    let selectedWbsTypes = spyOnProperty(systemwbsesFacade, 'getSelectedWbsTypes$', 'get');
    selectedWbsTypes.and.returnValue(of([
      { id: '1', parentWorkBreakDownTypeId: null, name: 'test 1', lastModified: new Date(), lastModifiedBy: 'user 1' } as WbsTypeEntity,
      { id: '2', parentWorkBreakDownTypeId: '1', name: 'test 2', lastModified: new Date(), lastModifiedBy: 'user 2' } as WbsTypeEntity
    ]));

    component.ngOnInit();
    expect(component.wbsHierarchies.length).toBe(1);
    expect(component.wbses.length).toBe(1);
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

  it('Should open settings panel', () => {
    component.settingsPanel = new SidePanelComponent();
    component.openSettings();
    expect(component.showSettings).toBe(true);
  });

  it('Should close settings panel', () => {
    component.onCloseSettings();
    expect(component.showSettings).toBe(false);
  });

  it('Should focus on error element if close settings panel has error', () => {
    allWbseVM[0].codeLogic.errorCode = 'code has error';
    allWbseVM[0].codeLogic.hasError;
    allWbseVM[0].wbsHasError;

    component.allWbses[0] = allWbseVM[0];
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

  fit('should sort the wbs items', () => {
    console.log("hello");
    let all: WbsEntity[] = [];
    let wbs: WbsEntity;

    component.wbsHierarchies =
    [{ id: '1', parentWorkBreakDownTypeId: null, name: 'Account Codes', lastModified: new Date(), lastModifiedBy: 'user 1' } as WbsTypeEntity,
     { id: '2', parentWorkBreakDownTypeId: '1', name: 'Account Codes', lastModified: new Date(), lastModifiedBy: 'user 1' } as WbsTypeEntity];

    wbs = {
      id: '1', 
      libraryId: '1', 
      code: "0102", 
      name: "Test1", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    wbs = {
      id: '2', 
      libraryId: '1', 
      code: "0101", 
      name: "Test2", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    wbs = {
      id: '3', 
      libraryId: '1', 
      code: "010A", 
      name: "Test3", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    wbs = {
      id: '4', 
      libraryId: '1', 
      code: "0103", 
      name: "Test4", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    wbs = {
      id: '5', 
      libraryId: '1', 
      code: "", 
      name: "Test6", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    wbs = {
      id: '6', 
      libraryId: '1', 
      code: "", 
      name: "Test5", 
      quantity: '', 
      unit: '', 
      parentWorkBreakDownId: null, 
      workBreakDownTypeId: '2', 
      lastModified: new Date(), 
      lastModifiedBy: 'me', 
      createdBy: 'me', 
      created: new Date()
    } as WbsEntity;
    all.push(wbs);

    //We are testing if this function sorts correctly.
    //This function is called from ngOnInit.
    component.wbses = component.formWbses(all);

    //sorting by code then name, this is the order we should get:
    //component.wbses.forEach(w => console.log(w.code + " " + w.name));
    expect(component.wbses[0].wbs.id).toBe("6");
    expect(component.wbses[1].wbs.id).toBe("5");
    expect(component.wbses[2].wbs.id).toBe("2");
    expect(component.wbses[3].wbs.id).toBe("1");
    expect(component.wbses[4].wbs.id).toBe("4");
    expect(component.wbses[5].wbs.id).toBe("3");
  });
});
