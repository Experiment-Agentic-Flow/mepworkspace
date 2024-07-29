import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import {
  CostLibraryService,
  SystemwbsesFacade
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  EditingWbsRow,
  HierarchyLevel,
  WbsItem,
  WbsItemsFacade,
  WbsSettingsVM,
  WbsTypeClients,
  Wbs as WbsVM,
  WorkBreakdownStructuresConfig
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { BsSimpleModalComponent, KeyboardEventKey, TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper";
import { of, throwError } from 'rxjs';
import { WbsType as WbsTypeVM } from '../../../../../data-access/src/lib/models/viewmodel/wbstype';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsSettingsComponent } from './wbs-settings.component';

describe('WbsSettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

  beforeEach(async() => {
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

      loadAllSystemWbses() {},
      updateWbsType(id: string, patch: JsonPatch) {},
      clearWbsTypeUpdateError() {},
      clearUpdatedWbsType() {}
    };

    const costLibraryServiceStub = <any>{
      checkWbsTypeIsInUseAndOnline(wbsId: any) {
        return of([]);
      }
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get deletedWbsItem$() {
        return of();
      },

      loadAll() {},
      clearUpdatedWbsItem() {}
    };

    await TestBed.configureTestingModule({
      imports: [
        UiCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientTestingModule,
        TranslocoModule,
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
        FormatDatePipe,
        WbsSettingsComponent,
        WbsSettingsLevelComponent,
        WbsComponent,
        WbsItemRowComponent,
        WbsItemsContainerComponent
      ],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/wbs' } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsComponent);
    component = fixture.componentInstance;
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';

    const wbsType = new WbsTypeVM();
    wbsType.name = 'Test wbs';
    wbsType.id = '2';
    component.wbsTypes.push(wbsType);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Should test call on ngOnInit - getUpdated$', () => {
    component.wbsTypeIsOnline = false;
    const wbsType = new WbsTypeVM();
    wbsType.name = 'new';
    wbsType.id = '1';
    wbsType.isOnline = true;

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of(wbsType) as any);

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.wbsTypeIsOnline).toBe(true);

    wbsType.id = '3';
    component.ngOnInit();

    wbsType.id = '2';
    const index = component.wbsTypes.findIndex(wh => wh.id === wbsType.id);
    component.levels[index] = new HierarchyLevel();
    component.levels[index].nameLogic = new TextInputLogic();
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should test call on ngOnInit - updateError$', () => {
    const error: any = { status: 409 };
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'updateError$', 'get').and.returnValue(of(error) as any);
    // let wbsItemsFacade=TestBed.get(WbsItemsFacade);
    const spy = spyOn(systemWbsesFacade, 'clearWbsTypeUpdateError');

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should test call on ngOnInit- allSystemWbses$', () => {
    const names: any[] = [];
    for (let i = 0; i < 3; i++) {
      const row = { id: '' + i, name: 'wbs' + i };
      names.push(row);
    }
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(names) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should call WBS Item Updated on ngOnInit- getUpdated', () => {
    component.wbsTypeIsOnline = true;
    const wbsItem: WbsItem = {
      id: '1',
      name: 'new',
      code: '001',
      unit: '',
      keyQuantityType: '',
      libraryId: 'Library 1',
      lastModified: new Date(),
      parentWorkBreakDownId: '1',
      lastModifiedBy: 'user1',
      workBreakDownTypeId: '1',
      rootWorkBreakDownTypeId: '1'
    };
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    spyOnProperty(wbsItemsFacade, 'getUpdated$', 'get').and.returnValue(of(wbsItem) as any);
    const spy = spyOn(wbsItemsFacade, 'clearUpdatedWbsItem');

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.wbsTypeIsOnline).toBe(true);
  });

  it('must have required UI Items', () => {
    component.wbsTypeNameInput = null;
    component.beginEdit();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['edit-btn', `${component.wbsType.id}-attribute-list`, 'toggleOnlineSwitch']);

    expect(helper.getById<HTMLInputElement>('toggleOnlineSwitch').checked).toBeFalsy();

    component.beginEdit();
    fixture.detectChanges();

    expect(document.activeElement).toBeDefined();
    //expect(document.activeElement.id).toBe('name-');
  });

  it('should not create WBS w/o name', () => {
    const names = [];
    for (let i = 0; i < 3; i++) {
      const row = { id: '' + i, name: 'wbs' + i };
      names.push(row);
    }
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(names) as any);
    component.ngOnInit();

    component.nameLogic.value = '';
    component.validateNameBlur();
    expect(component.nameLogic.errorCode).toBeTruthy();

    component.nameLogic.value = 'wbs 1';
    component.duplicatedName = 'wbs 1';
    component.validateNameBlur();
    expect(component.nameLogic.errorCode).toBeTruthy();

    component.nameLogic.value = 'new name';
    component.duplicatedName = undefined;
    component.validateNameBlur();
    expect(component.nameLogic.errorCode).toBe('');

    component.nameLogic.value = 'Largest name value to test Maximum length validation';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('should not create Wbs with more than 35 char length', () => {
    const maxLength = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ';
    component.nameLogic.setInitialValue(maxLength);
    component.nameLogic.validateKey();
    expect(component.nameLogic.errorCode).toBeTruthy();
  });

  it('trims spaces from name', () => {
    component.nameLogic.value = '  Sample  ';
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.nameLogic.value).toBe('Sample');
  });

  it('on Tab key should start edit', () => {
    component.onTabKeyEvent({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

    component.onTabKeyEvent({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.beginEdit();
    fixture.detectChanges();
    expect(component.wbsTypeNameInput).toBeDefined();
    //expect(component.wbsTypeNameInput.input.nativeElement.focus).toHaveBeenCalled();
  });

  it('should toggle online', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();

    component.wbsType.id = '1';
    component.wbsType.name = 'name';
    component.wbsType.isOnline = false;

    const service = TestBed.inject(CostLibraryService);
    const spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline');
    spy.and.returnValue(of(true) as any);
    // spyOn(component.wbsTypeCantChangeOnlineModal,'show');
    // checkWbsTypeIsInUseAndOnline.and.returnValue(of(true));

    component.toggleOnline(false);
    fixture.detectChanges();
    // expect(component.wbsTypeCantChangeOnlineModal.show).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();

    spy.and.returnValue(of(false) as any);
    component.nameLogic.value = '';
    component.nameLogic.errorCode = 'error';
    component.toggleOnline(false);

    //spy = spyOn(component, 'saveSettings');
    component.toggleOnline(true);
    expect(spy).toHaveBeenCalled();

    spy.and.returnValue(throwError('error') as any);
    component.toggleOnline(false);
    expect(spy).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('should save settings', () => {
    component.nameLogic.setInitialValue('qwerty');
    component.wbsType.isOnline = false;
    const level = new HierarchyLevel();
    //const levelno = level.label;
    level.nameLogic.setInitialValue('Level 1');
    level.nameLogic.dirty = true;
    component.levels = [level];

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'updateWbsType');
    component.onSaveHierarchy();
    component.changeName();

    component.nameLogic.errorCode = 'wbsAlreadyExists';
    expect(spy).toHaveBeenCalled();
  });

  it('Should Validate Name key', () => {
    component.nameLogic.value = 'Name';
    expect(component.validateNameKey()).toBeTruthy();

    component.nameLogic.value = 'very Large value to test Name validation';
    expect(component.validateNameKey()).toBeFalsy();
  });

  it('Should toggle WBS Type online on Enter', () => {
    component.nameLogic.value = 'Name';
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline = false;
    let event = { key: KeyboardEventKey.Enter } as KeyboardEvent;
    component.onKeyUpOnline(event);

    event = { key: KeyboardEventKey.ArrowUp } as KeyboardEvent;
    component.onKeyUpOnline(event);
    //expect(component.saveSettings()).toHaveBeenCalled();

    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline = true;
    component.wbsTypeCantChangeOnlineModal = new BsSimpleModalComponent();
    const service = TestBed.inject(CostLibraryService);
    const spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline').and.callThrough();

    event = { key: KeyboardEventKey.Enter } as KeyboardEvent;
    component.onKeyUpOnline(event);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('Should be able to set WBS Settings Data', () => {
    component.estimateWbs = false;
    let wbsType = new WbsTypeVM();
    wbsType.name = 'Test';
    wbsType.id = '1';
    wbsType.wbsTypeClient = WbsTypeClients.estimate;

    const wbsSettingsVM: WbsSettingsVM = new WbsSettingsVM();
    wbsSettingsVM.wbsHierarchy = wbsType;
    component.setWbsSettingsData = wbsSettingsVM;

    wbsType = new WbsTypeVM();
    wbsType.name = 'Test wbs';
    wbsType.id = '2';
    wbsType.wbsTypeClient = WbsTypeClients.estimate;

    wbsSettingsVM.wbsTypes = [wbsType];
    wbsSettingsVM.lastModified = new Date();
    wbsSettingsVM.lastModifiedBy = 'User 1';
    const spy = spyOn(component, 'validateNameBlur');

    component.setWbsSettingsData = wbsSettingsVM;
    component.loadWbsSettingsData(wbsSettingsVM, true);
    expect(component.estimateWbs).toBe(true);
    expect(spy).toBeTruthy();
  });

  it('Should call Deleted WBS Item on ngOnInit- deletedWbsItem', () => {
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const deletedWbsItemSpy = spyOnProperty(wbsItemsFacade, 'deletedWbsItem$', 'get');
    deletedWbsItemSpy.and.returnValue(of('1') as any);
    component.ngOnInit();
    expect(component.lastModified).toBeDefined();

    // reset last Modified to make another call for else part (branch coverage)
    component.lastModified = undefined;
    deletedWbsItemSpy.and.returnValue(of(undefined)).and.returnValue(of(undefined) as any);
    component.ngOnInit();
    expect(component.lastModified).toBeUndefined();
  });

  // it("should cpver showSpaceAndScrollDown",()=>{
  //   expect(component.showSpace).toBeFalsy();

  //   component.showSpaceAndScrollDown(true);
  //   expect(component.showSpace).toBeTruthy();

  // })
});
