import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade, WbsItemsFacade, WbsEntities } from '@hcworkspace/twine-persist';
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

//Can't measure the dynamic height using get property 'gridContainerHeight' in spec
//TODO: Remove x after fixing test to pass
describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get getSelectedWbsTypes$() {
        return of([]);
      },
      get getUpdated$() {
        return of([]);
      },
      loadAllSystemWbses() { }
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      get getUpdated$() {
        return of([]);
      },

      loadAll() { },
      clearUpdatedWbsItem() { }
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
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub }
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
    component.wbsTypeData[0].id = "1";
    component.wbsTypeData[0].name = "panelWbsTypes 1";
    component.wbsTypeData[0].parentWorkBreakDownTypeId=null;
    expect(component).toBeTruthy();
  });

  it('Should be able to Add level', () => {

    component.wbses = new Array<EditingWbsRow>();
    component.wbses[0].wbs = new WbsVM();
    component.wbses[0].editingWbsRowParent = new EditingWbsRow();
    component.wbses[0].isExpanded = true;

    component.wbsHierarchies = new WbsTypeVM();
    component.wbsHierarchies.id = "1";
    component.wbsHierarchies.name = "panelWbsTypes 1";
    component.addLevel();
    expect(component.wbses.length).toBe(2);
  });

  it('Should form WBS hierarchy', () => {
    let wbses: any[] = new Array();

    for (let i = 1; i < 3; i++) {
      wbses[i].id = '' + i;
      wbses[i].libraryId = 'Lib' + i;
      wbses[i].name = 'wbs' + i;
    }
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
    component.wbsSettingsPanel = new WbsSettingsComponent(date, systemWbsesFacadeStub, new WbsItemsFacade(null), costLibrariesFacadeStub, new TranslocoService(null, null, null, null, null, null));
    component.openSettings();
    expect(component.settingsPanel.show).toBeTruthy();
  });

  it('Should be able to close settings', () => {
    component.onCloseSettings();
    expect(component.showSettings).toBeFalsy();
  })
});
