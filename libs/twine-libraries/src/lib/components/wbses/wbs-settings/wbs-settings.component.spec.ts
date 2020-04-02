import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsSettingsComponent, HierarchyLevel } from './wbs-settings.component';
import { TwineCommonModule } from '../../../common/twine-common.module';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { FormsModule } from '@angular/forms';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { WbsComponent } from '../../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { Key } from '@grapecity/wijmo';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';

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

      loadAll() {},
      clearUpdatedWbsItem() {}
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('must have required UI Items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['edit-btn', `${component.wbsType.id}-attribute-list`, 'toggleOnlineSwitch']);

    expect(helper.getById<HTMLInputElement>('toggleOnlineSwitch').checked).toBeFalsy();

    component.beginEdit();
    fixture.detectChanges();

    expect(document.activeElement).toBeDefined();
    //expect(document.activeElement.id).toBe('name-');
  });

  it('should not create WBS w/o name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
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
    component.onTabKeyEvent({ keyCode: Key.Enter } as KeyboardEvent);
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
    const spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline').and.callThrough();
    // spyOn(component.wbsTypeCantChangeOnlineModal,'show');
    // checkWbsTypeIsInUseAndOnline.and.returnValue(of(true));

    component.toggleOnline(false);
    fixture.detectChanges();
    // expect(component.wbsTypeCantChangeOnlineModal.show).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  it('should save settings', () => {
    component.name.setInitialValue('qwerty');
    component.wbsType.isOnline = false;
    let level = new HierarchyLevel();
    level.nameLogic.setInitialValue('Level 1');
    level.nameLogic.dirty = true;
    component.levels = [level];
    component.onSaveHierarchy();
    component.saveSettings();
  });

  it('Should Validate Name key',()=>{
    component.name.value="Name";
    expect(component.validateNameKey()).toBeTruthy();

    component.name.value="very Large value to test Name validation";
    expect(component.validateNameKey()).toBeFalsy();
  }) ; 

  xit('Should toggle WBS Type online on Enter',()=>{
    component.name.value="Name";
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline=false;
    let event={ keyCode: Key.Enter} as KeyboardEvent;
    component.onKeyUpOnline(event);
    //expect(component.saveSettings()).toHaveBeenCalled();

    component.wbsType = new WbsTypeVM();
    component.wbsType.name = 'Test';
    component.wbsType.id = '1';
    component.wbsType.isOnline=true;
    component.wbsTypeCantChangeOnlineModal=new BsSimpleModalComponent();
    const service = TestBed.get(CostLibraryService);
    const spy = spyOn(service, 'checkWbsTypeIsInUseAndOnline').and.callThrough();

    component.onKeyUpOnline(event);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

  })
});
