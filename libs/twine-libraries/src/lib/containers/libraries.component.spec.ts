import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostLibrariesComponent } from '../components/costlibraries/costlibraries.component';
import { TwineCommonModule } from '../common/twine-common.module';
import { CreateComponent } from '../components/costlibraries/create/create.component';
import { Store, StoreModule } from '@ngrx/store';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { SystemlevelTablesComponent } from '../components/systemlevel-tables/systemlevel-tables.component';
import { ViewCostLibrariesComponent } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component';
import { costLibrariesFacadeStub } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { of } from 'rxjs';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  const systemWbsesFacadeStub = <any>{
    get allSystemWbses$() {
      return of([]);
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

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        LibrariesComponent,
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        SystemlevelTablesComponent
      ],
      imports: [
        RouterTestingModule,
        BrowserModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        CreateComponent,
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  //comment for checkin
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
