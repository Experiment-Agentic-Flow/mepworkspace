import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade, WbsItemsFacade, WbsEntities,WbsEntity } from '@hcworkspace/twine-persist';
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
import { DateTimeFormats } from '../../common/localization/DateTimeFormats';
import { systemWbsesFacadeStub, costLibrariesFacadeStub } from '../../components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { TranslocoService } from '@ngneat/transloco';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { WbsTypeDeleteError } from 'libs/twine-persist/src/lib/+state/systemwbses/systemwbses.actions';
import { WbsItemsPartialState } from 'libs/twine-persist/src/lib/+state/wbs-items/wbs-items.reducer';
import { TranslocoMissingHandler } from '@ngneat/transloco/lib/transloco-missing-handler';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

//Can't measure the dynamic height using get property 'gridContainerHeight' in spec
//TODO: Remove x after fixing test to pass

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

describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;

  // let wbses: any[] = new Array<WbsEntities>();

  //   for (let i = 1; i < 4; i++) {
  //     let wbs:WbsEntity={
  //       'id':i.toString(),
  //       'name':'WBS1',
  //       'code':'001',
  //       'created':new Date(),
  //       'cretaedBy':"User1",
  //       'lastModified':new Date(),
  //       'lastModifiedBy':"user1",
  //       'libraryId':'Lib1',
  //       'parentWorkBreakDownId':null,
  //       'quantity':"2",
  //       'unit':'meter',
  //       'workBreakDownTypeId':"WBSType1"
  //     };
  //     wbses.push(wbs);
  //   }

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
      clearUpdatedWbsType() {},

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
    fixture.detectChanges();
  });

  it('should create', () => {
    component.wbsTypeData = new Array<WbsTypeDto>();
    let wbs=new WbsTypeDto();
    wbs.id = "1";
    wbs.name = "panelWbsTypes 1";
    wbs.parentWorkBreakDownTypeId=null;
    component.wbsTypeData.push(wbs);
    expect(component).toBeTruthy();
  });

  it('Should be able to Add level', () => {

    component.wbses = new Array<EditingWbsRow>();
    let wbs=new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.editingWbsRowParent = new EditingWbsRow();
    wbs.isExpanded = true;
    component.wbses.push(wbs);

    component.wbsHierarchies = new Array<WbsTypeVM>();
    let wbHhier=new WbsTypeVM();
    wbHhier.id = "1";
    wbHhier.name = "panelWbsTypes 1";
    component.wbsHierarchies.push(wbHhier);
    component.addLevel();
    expect(component.wbses.length).toBe(2);
  });

  it('Should form WBS hierarchy', () => {
    let wbses: any[] = new Array<WbsEntities>();

    for (let i = 1; i < 4; i++) {
      let wbs:WbsEntity={
        'id':i.toString(),
        'name':'WBS1',
        'code':'001',
        'created':new Date(),
        'cretaedBy':"User1",
        'lastModified':new Date(),
        'lastModifiedBy':"user1",
        'libraryId':'Lib1',
        'parentWorkBreakDownId':null,
        'quantity':"2",
        'unit':'meter',
        'workBreakDownTypeId':"WBSType1"
      };
      wbses.push(wbs);
    }
    component.wbsHierarchies = new WbsTypeVM();
    component.wbsHierarchies.id = "1";
    component.wbsHierarchies.name = "panelWbsTypes 1";

    let result = component.formWbses(wbses);
    expect(result.length).toBe(3);
  });

  it('Should be able to Open Settings', () => {
    component.wbsHierarchies = new WbsTypeVM();
    component.wbsHierarchies.id = "1";
    component.wbsHierarchies.name = "panelWbsTypes 1";

    component.wbsTypeData = new WbsTypeVM();
    component.wbsTypeData.id = "1";
    component.wbsTypeData.name = "panelWbsTypes 1";
    component.settingsPanel = new SidePanelComponent();
    let date: DateTimeFormats;
    let state:Store<WbsItemsPartialState>;
    let transloco:TranslocoService;
    component.wbsSettingsPanel=new WbsSettingsComponent(date,systemWbsesFacadeStub,wbsItemsFacadeStub,costLibrariesFacadeStub,transloco);
    component.openSettings();
    expect(component.settingsPanel.show).toBeTruthy();
  });

  it('Should be able to close settings', () => {
    component.onCloseSettings();
    expect(component.showSettings).toBeFalsy();
  });

  it('Should Set breadcrumbs',()=>{
    component.setBreadcrumbs('breadcrumb');
    expect(component.breadcrumbItems.length).toBe(2);
  });
});
