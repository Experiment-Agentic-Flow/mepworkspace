import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsSettingsComponent } from './wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { FormsModule } from '@angular/forms';
import { WbsType as WbsTypeVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { SystemwbsesFacade, WbsItemsFacade, JsonPatch, CostLibraryService, TwinePersistConfigService, WbsItem, WbsTypeClients } from '@hcworkspace/twine-persist';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { Key } from '@grapecity/wijmo';
import { Wbs as WbsVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwineCommonModule, BsSimpleModalComponent, TextInputLogic } from '@hcworkspace/twine-libraries';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { EditingWbsRow, HierarchyLevel, WbsSettingsVM } from '../../models/wbs-model';

describe('WbsSettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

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
      clearUpdatedWbsType() { }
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

      loadAll() { },
      clearUpdatedWbsItem() { }
    };

    TestBed.configureTestingModule({
      imports: [TwineCommonModule, RouterTestingModule, FormsModule, HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init(), StoreModule.forRoot({})],
      declarations: [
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
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsComponent);
    component = fixture.componentInstance;
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';

    let wbsType = new WbsTypeVM();
    wbsType.name = 'Test wbs';
    wbsType.id = '2';
    component.wbsHierarchies.push(wbsType);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Should test call on ngOnInit - getUpdated$', () => {
    let wbsType = new WbsTypeVM();
    wbsType.name = 'new';
    wbsType.id = '1';
    
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of(wbsType));

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();

    wbsType.id = '3';
    component.ngOnInit();

    wbsType.id = '2';
    let index=component.wbsHierarchies.findIndex(wh => wh.id === wbsType.id)
    component.levels[index]=new HierarchyLevel();
    component.levels[index].nameLogic=new TextInputLogic();
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should test call on ngOnInit - updateError$', () => {

    let error: any = { 'status': 409 };
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'updateError$', 'get').and.returnValue(of(error));
    // let wbsItemsFacade=TestBed.get(WbsItemsFacade);
    const spy = spyOn(systemWbsesFacade, 'clearWbsTypeUpdateError');

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });


  it('Should test call on ngOnInit- allSystemWbses$', () => {
    let names: any[]=[];
    for (let i = 0; i < 3; i++) {
      let row = { 'id': '' + i, 'name': 'wbs' + i }
      names.push(row);
    }
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(names));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should call WBS Item Updated on ngOnInit- getUpdated', () => {

    let wbsItem: WbsItem = {
      id: '1',
      name: 'new',
      code: '001',
      libraryId: 'Library 1',
      lastModified: new Date(),
      parentWorkBreakDownId: '1',
      quantity: '1',
      lastModifiedBy: 'user1',
      unit: 'meter',
      workBreakDownTypeId: '1'
    };
    let wbsItemsFacade = TestBed.get(WbsItemsFacade);
    spyOnProperty(wbsItemsFacade, 'getUpdated$', 'get').and.returnValue(of(wbsItem));
    let spy = spyOn(wbsItemsFacade, 'clearUpdatedWbsItem');

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  })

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
    let names = [];
    for (let i = 0; i < 3; i++) {
      let row = { 'id': '' + i, 'name': 'wbs' + i }
      names.push(row);
    }
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(names));
    component.ngOnInit();

    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();

    component.name.value = 'new name';
    component.validateNameBlur();
    expect(component.name.errorCode).toBe('');

    component.name.value = 'Largest name value to test Maximum length validation';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.name.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('should not create Wbs with more than 35 char length', () => {
    const maxLength = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ';
    component.name.setInitialValue(maxLength);
    component.name.validateKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it('trims spaces from name', () => {
    component.name.value = '  Sample  ';
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.name.value).toBe('Sample');
  });

  it('on Tab key should start edit', () => {
    component.onTabKeyEvent({ keyCode: Key.Up } as KeyboardEvent);

    component.onTabKeyEvent({ keyCode: Key.Space } as KeyboardEvent);
    component.beginEdit();
    fixture.detectChanges();
    //expect(component.wbsTypeNameInput.input.nativeElement.focus).toHaveBeenCalled();
  });

  it('should toggle online', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();

    component.wbsType.id = '1';
    component.wbsType.name = 'name';
    component.wbsType.isOnline = false;

    const service = TestBed.get(CostLibraryService);
    let spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline');
    spy.and.returnValue(of(true));
    // spyOn(component.wbsTypeCantChangeOnlineModal,'show');
    // checkWbsTypeIsInUseAndOnline.and.returnValue(of(true));

    component.toggleOnline(false);
    fixture.detectChanges();
    // expect(component.wbsTypeCantChangeOnlineModal.show).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();

    spy.and.returnValue(of(false));
    component.name.value = '';
    component.name.errorCode = 'error';
    component.toggleOnline(false);

    //spy = spyOn(component, 'saveSettings');
    component.toggleOnline(true);
    expect(spy).toHaveBeenCalled();

  });

  it('should save settings', () => {
    component.name.setInitialValue('qwerty');
    component.wbsType.isOnline = false;
    let level = new HierarchyLevel();
    let levelno = level.label;
    level.nameLogic.setInitialValue('Level 1');
    level.nameLogic.dirty = true;
    component.levels = [level];

    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let spy = spyOn(systemWbsesFacade, 'updateWbsType');
    component.onSaveHierarchy();
    component.changeName();

    component.name.errorCode = 'wbsAlreadyExists';
    expect(spy).toHaveBeenCalled();

  });

  it('Should Validate Name key', () => {
    component.name.value = "Name";
    expect(component.validateNameKey()).toBeTruthy();

    component.name.value = "very Large value to test Name validation";
    expect(component.validateNameKey()).toBeFalsy();
  });

  it('Should toggle WBS Type online on Enter', () => {
    component.name.value = "Name";
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline = false;
    let event = { keyCode: Key.Enter } as KeyboardEvent;
    component.onKeyUpOnline(event);

    event = { keyCode: Key.Up } as KeyboardEvent;
    component.onKeyUpOnline(event);
    //expect(component.saveSettings()).toHaveBeenCalled();

    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline = true;
    component.wbsTypeCantChangeOnlineModal = new BsSimpleModalComponent();
    const service = TestBed.get(CostLibraryService);
    const spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline').and.callThrough();

    event = { keyCode: Key.Enter } as KeyboardEvent;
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

    let wbsSettingsVM: WbsSettingsVM = new WbsSettingsVM();
    wbsSettingsVM.wbsTypeData = { ...wbsType };
    component.setWbsSettingsData = wbsSettingsVM;

    wbsType = new WbsTypeVM();
    wbsType.name = 'Test wbs';
    wbsType.id = '2';
    wbsType.wbsTypeClient = WbsTypeClients.estimate;

    wbsSettingsVM.wbsHierarchies = [{ ...wbsType }];
    wbsSettingsVM.lastModified = new Date();
    wbsSettingsVM.lastModifiedBy = "User 1";
    let spy = spyOn(component, 'validateNameBlur');

    component.setWbsSettingsData = wbsSettingsVM;
    component.loadWbsSettingsData(wbsSettingsVM, true);
    expect(component.estimateWbs).toBe(true);
    expect(spy).toBeTruthy();
  })
});
