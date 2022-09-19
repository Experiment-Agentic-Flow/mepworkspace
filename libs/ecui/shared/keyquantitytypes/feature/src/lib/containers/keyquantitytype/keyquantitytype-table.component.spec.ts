import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { KeyQuantityTypeTableComponent } from './keyquantitytype-table.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  SnackbarService,
  TextInputComponent,
  PrimaryButtonComponent,
  BreadcrumbComponent,
  ComboTitleComponent,
  SpinnerComponent,
  BsSimpleModalComponent,
  TextInputErrorComponent,
  MoreMenuComponent,
  TableComponent
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { EditingKeyQuantityTypeRow } from "libs/ecui/shared/keyquantitytypes/feature/src/lib/editing-keyquantitytype-row";
import { KeyQuantityTypeDto } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/dto/keyquantitytype";
import { KeyQuantityTypeServiceStub } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service.spec';
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";


describe('KeyQuantityTypeTableComponent', () => {
  let component: KeyQuantityTypeTableComponent;
  let fixture: ComponentFixture<KeyQuantityTypeTableComponent>;

  let allKeyQuantityTypesOverride: EditingKeyQuantityTypeRow[] = [];
  let allKeyQuantityTypes: EditingKeyQuantityTypeRow[] = [];
  let allKeyQuantityTypeDtos: KeyQuantityTypeDto[] = [];

  beforeEach(waitForAsync(() => {
    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {}
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    TestBed.configureTestingModule({
      declarations: [KeyQuantityTypeTableComponent, PrimaryButtonComponent, BreadcrumbComponent, TableComponent, ComboTitleComponent, SpinnerComponent, BsSimpleModalComponent, TextInputComponent, TextInputErrorComponent, MockComponent(MoreMenuComponent) ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        KeyQuantityTypeServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () =>  navigationFacadeStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KeyQuantityTypeTableComponent);
    component = fixture.componentInstance;

    allKeyQuantityTypes = [];
    allKeyQuantityTypesOverride = [];
    allKeyQuantityTypeDtos = [];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const kqt = new KeyQuantityType();
    kqt.id = "1";
    kqt.name = "test1";
    kqt.lastModified = new Date();

    const row = new EditingKeyQuantityTypeRow(kqt);
    expect(row.id).toBe(kqt.id);
    expect(row.name).toBe(kqt.name);
    expect(row.lastModified).toBe(kqt.lastModified);

    row.id = "2";
    row.name = "test2";
    row.lastModified = new Date();
    expect(row.id).toBe(kqt.id);
    expect(row.name).toBe(kqt.name);
    expect(row.lastModified).toBe(kqt.lastModified);
  });

  
});