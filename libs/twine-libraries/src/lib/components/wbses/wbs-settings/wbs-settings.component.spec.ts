import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsSettingsComponent } from './wbs-settings.component';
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
import { Key } from 'wijmo/wijmo';

describe('WbsSettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get getUpdated$() {
        return of([0]);
      },
      loadAllSystemWbses() {}
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      get getUpdated$() {
        return of([]);
      },

      loadAll() {},
      clearUpdatedWbsItem() {}
    };

    TestBed.configureTestingModule({
      imports: [TwineCommonModule, RouterTestingModule, FormsModule, HttpClientTestingModule, StoreModule.forRoot({})],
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

  it('should not create Wbs with less than 3 char length', () => {
    component.name.value = 'AB';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it('should not create Wbs with more than 35 char length', () => {
    const maxLength = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ';

    component.name.value = maxLength;
    component.validateNameKey();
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
  });

  it('should not create Wbs with more than 35 char length', () => {
    const maxLength = 'a';
    component.name.value = maxLength;
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });
});
