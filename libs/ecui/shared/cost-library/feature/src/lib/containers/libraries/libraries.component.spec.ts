import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostLibrariesComponent } from '../../components/cost-libraries/libraries/costlibraries.component';
import { Store, StoreModule } from '@ngrx/store';
import { CostLibrariesFacade, SystemwbsesFacade, CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { of } from 'rxjs';
import { ViewCostLibrariesComponent } from '../../components/cost-libraries/viewcostlibraries/viewcostlibraries.component';
import { SystemlevelTablesComponent } from '../../components/systemlevel-tables/systemlevel-tables.component';
import { CreateCostlibraryComponent } from '../../components/cost-libraries/createcostlibrary/createcostlibrary.component';
import { costLibrariesFacadeStub } from '../../components/cost-libraries/viewcostlibraries/viewcostlibraries.component.spec';
import { BsConfirmModalComponent, BsDropdownComponent, BsSimpleModalComponent, ComboTitleComponent, PrimaryButtonComponent, SectionHeaderComponent, SpinnerComponent, TextInputErrorComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  const licenseFacadeStub = {
    get featureFlagData$() { return of({ Twine_WIP: true }) },
    get flagsLoaded$() { return of(true) }
  };

  const systemWbsesFacadeStub = <any>{
    get allSystemWbses$() {
      return of([]);
    },
    get error$() {
      return of(undefined);
    },
    get isSystemWbsesLoaded$(){
      return of([]);
    },
    get deletedWbsType$() {
      return of([]);
    },
    get getUpdated$() {
      return of(undefined);
    },
    get getSelectedWbsTypes$() {
      return of(undefined);
    },
    clearSelectedWbsTypes() { },
    clearDeletedWbsType() { },
    loadAllSystemWbses() { },
    selectWbsTypes() { },
    deleteWbsType() { },
    updateWbsType() { }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        LibrariesComponent,
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        SystemlevelTablesComponent,
        MockComponent(BsDropdownComponent),
        SpinnerComponent,
        ComboTitleComponent,
        BsConfirmModalComponent,
        BsSimpleModalComponent,
        SectionHeaderComponent,
        PrimaryButtonComponent,
        TextInputErrorComponent
      ],
      imports: [
        RouterTestingModule,
        BrowserModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        CreateCostlibraryComponent,
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: CostLibraryConfig, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  //comment for checkin
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('verify ngOnInit', () => {
    component.ngOnInit();
    expect(component.showLoader).toBeTruthy();
  })
});
