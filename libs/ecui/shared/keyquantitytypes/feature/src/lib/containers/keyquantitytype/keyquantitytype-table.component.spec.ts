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
  TableComponent,
  MoreKeys,
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { KeyQuantityTypeRow } from 'libs/ecui/shared/keyquantitytypes/feature/src/lib/editing-keyquantitytype-row';
import { KeyQuantityTypeDto } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/dto/keyquantitytype';
import { KeyQuantityTypeServiceStub } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service.spec';
import { KeyQuantityType } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype';

describe('KeyQuantityTypeTableComponent', () => {
  let component: KeyQuantityTypeTableComponent;
  let fixture: ComponentFixture<KeyQuantityTypeTableComponent>;

  const kqt1 = new KeyQuantityType();

  const kqt2 = new KeyQuantityType();
  const row1 = new KeyQuantityTypeRow(kqt1, true);
  const row2 = new KeyQuantityTypeRow(kqt2);

  beforeEach(waitForAsync(() => {
    kqt1.id = '1';
    kqt1.name = 'test1';
    kqt1.lastModified = new Date();

    kqt2.id = '2';
    kqt2.name = 'test2';
    kqt2.lastModified = new Date();

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    TestBed.configureTestingModule({
      declarations: [
        KeyQuantityTypeTableComponent,
        PrimaryButtonComponent,
        BreadcrumbComponent,
        TableComponent,
        ComboTitleComponent,
        SpinnerComponent,
        BsSimpleModalComponent,
        TextInputComponent,
        TextInputErrorComponent,
        MockComponent(MoreMenuComponent),
      ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        KeyQuantityTypeServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon],
        },
        add: {},
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KeyQuantityTypeTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const kqt = kqt1;
    const row = new KeyQuantityTypeRow(kqt);
    expect(row.id).toBe(kqt1.id);
    expect(row.name).toBe(kqt.name);
    expect(row.lastModified).toBe(kqt.lastModified);

    row.id = '2';
    row.name = 'test2';
    row.lastModified = new Date();
    expect(row.id).toBe(kqt.id);
    expect(row.name).toBe(kqt.name);
    expect(row.lastModified).toBe(kqt.lastModified);
  });

  it('should deleteKeyQuantityType', () => {
    component.allKeyQuantityTypes = [row1, row2];
    component.selectedKeyQuantityType = row1;
    component.deleteKeyQuantityType(row1);
    expect(component.selectedKeyQuantityType).toBe(row2);

    row1.isNewItem = false;
    component.allKeyQuantityTypes = [row1, row2];
    component.selectedKeyQuantityType = row1;
    component.deleteKeyQuantityType(row1);
    expect(component.selectedKeyQuantityType).toBe(row2);

    component.allKeyQuantityTypes = [row1, row2];
    component.selectedKeyQuantityType = row1;
    component.deleteKeyQuantityType(row2);
    expect(component.selectedKeyQuantityType).toBe(row1);

    component.deleteFailed(row1, { failedDelete: true });

    // coverage
    component.invokeCommandOnRow(undefined);
    component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Delete });
    component.invokeCommandOnRow({ row: row1, menuItem: '' });
  });

  it('should createColumnInfos', () => {
    component.createColumnInfos();
    expect(component.keyQuantityTypeColumnInfos.length).toBeGreaterThan(0);
    expect(component.initialSortFieldName).toBeTruthy();
  });

  it('should onTextEditChanged', () => {
    component.allKeyQuantityTypes = [row1];
    component.selectedKeyQuantityType = row1;

    component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'hello' });
    expect(row1.name).toBe('hello');

    component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'hello' });
    expect(row1.name).toBe('hello');

    row1.isNewItem = false;
    component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'goodbye' });
    expect(row1.name).toBe('goodbye');

    row1.isNewItem = true;
    component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'hello' });
    expect(row1.name).toBe('hello');
  });

  it('should validateName', () => {
    component.allKeyQuantityTypes = [row1, row2];
    component.selectedKeyQuantityType = row1;

    let result = component.validateFieldChange(row2, 'name', 'hello');
    expect(result.errorCode).toBeFalsy();

    result = component.validateFieldChange(row2, 'name', 'test1');
    expect(result.errorCode).toBeTruthy();

    row1.isNewItem = true;
    result = component.validateFieldChange(row1, 'name', ' ');
    expect(result.errorCode).toBeFalsy();

    row1.isNewItem = false;
    result = component.validateFieldChange(row2, 'name', ' ');
    expect(result.errorCode).toBeTruthy();
  });

  it('should createKeyQuantityType', () => {
    component.allKeyQuantityTypes = [row1, row2];
    component.selectedKeyQuantityType = row1;

    component.createKeyQuantityType();
    expect(component.selectedKeyQuantityType === row1).toBeFalsy();

    component.onRowClick({ row: row1, textInputFieldName: 'name' });
    expect(component.selectedKeyQuantityType === row1).toBeTruthy();

    component.onNonRowClick();
    expect(component.selectedKeyQuantityType === row1).toBeFalsy();

    let dto = new KeyQuantityTypeDto();
    dto.isDeleted = true;
    component.getAllSucceeded([dto]);

    expect(component.selectedKeyQuantityType).toBeFalsy();
  });

  it('should setEmptyState', () => {
    component.setEmptyState(true);
    expect(component.emptyStateData).toBeTruthy();
    component.setEmptyState(false);
    expect(component.emptyStateData).toBeFalsy();
  });

  it('should execute findState and validateInputField methods', () => {
    component.findState.getRowCount();
    component.findState.getColumnCount();
    component.findState.getFindStartAt();
    component.findState.getCellTextAt(0, 0);
    component.findState.textWasFound(0, 0);
    component.validateInputField.testChangedValue(row1, 'name', 'goodbye');
  });
});
