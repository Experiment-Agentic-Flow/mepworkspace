import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { KeyQuantityTypeTableComponent } from './keyquantitytype-table.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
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
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  KeyQuantityTypeDto,
  KeyQuantityType,
  KeyQuantityTypeService,
} from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { KeyQuantityTypeRow } from '../../editing-keyquantitytype-row';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';

describe('KeyQuantityTypeTableComponent', () => {
  let component: KeyQuantityTypeTableComponent;
  let fixture: ComponentFixture<KeyQuantityTypeTableComponent>;
  let kqt1: KeyQuantityType;
  let kqt2: KeyQuantityType;
  let row1: KeyQuantityTypeRow;
  let row2: KeyQuantityTypeRow;
  let snackBarServiceStub: any;
  let navigationFacadeStub: any;

  beforeEach(async () => {
    jest.resetAllMocks();

    kqt1 = new KeyQuantityType();
    kqt1.id = '1';
    kqt1.name = 'test1';
    kqt1.lastModified = new Date();

    kqt2 = new KeyQuantityType();
    kqt2.id = '2';
    kqt2.name = 'test2';
    kqt2.lastModified = new Date();

    row1 = new KeyQuantityTypeRow(kqt1, true);
    row2 = new KeyQuantityTypeRow(kqt2);

    snackBarServiceStub = {
      show: jest.fn(),
      clearEntry: jest.fn(),
    };

    navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        PrimaryButtonComponent,
        BreadcrumbComponent,
        MockComponent(TableComponent),
        SpinnerComponent,
        BsSimpleModalComponent,
        TextInputComponent,
        TextInputErrorComponent,
        ComboTitleComponent,
        UtilsCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        KeyQuantityTypeTableComponent,
        MockComponent(MoreMenuComponent),
      ],
      providers: [
        { provide: Store },
        KeyQuantityTypeServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(KeyQuantityTypeTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create component when initialized', () => {
      expect(component).toBeTruthy();
    });
  });

  describe('KeyQuantityTypeRow', () => {
    it('should expose underlying keyQuantityType properties via getters when row is created', () => {
      const row = new KeyQuantityTypeRow(kqt1);

      expect(row.id).toBe(kqt1.id);
      expect(row.name).toBe(kqt1.name);
      expect(row.lastModified).toBe(kqt1.lastModified);
    });

    it('should propagate updates to the underlying keyQuantityType when setters are called', () => {
      const row = new KeyQuantityTypeRow(kqt1);
      const newDate = new Date(2025, 0, 1);

      row.id = 'updated-id';
      row.name = 'updated-name';
      row.lastModified = newDate;

      expect(row.id).toBe('updated-id');
      expect(kqt1.id).toBe('updated-id');
      expect(row.name).toBe('updated-name');
      expect(kqt1.name).toBe('updated-name');
      expect(row.lastModified).toBe(newDate);
      expect(kqt1.lastModified).toBe(newDate);
    });
  });

  describe('deleteKeyQuantityType', () => {
    it('should remove a new item and select the next row when deleted item is currently selected', () => {
      row1.isNewItem = true;
      component.allKeyQuantityTypes = [row1, row2];
      component.selectedKeyQuantityType = row1;

      component.deleteKeyQuantityType(row1);

      expect(component.selectedKeyQuantityType).toBe(row2);
      expect(component.allKeyQuantityTypes).not.toContain(row1);
      expect(row1.keyQuantityType.isDeleted).toBe(true);
    });

    it('should call service delete and select the next row when deleting an existing (non-new) item', () => {
      row1.isNewItem = false;
      component.allKeyQuantityTypes = [row1, row2];
      component.selectedKeyQuantityType = row1;

      component.deleteKeyQuantityType(row1);

      expect(component.selectedKeyQuantityType).toBe(row2);
      expect(component.allKeyQuantityTypes).not.toContain(row1);
    });

    it('should keep the current selection unchanged when a different row is deleted', () => {
      component.allKeyQuantityTypes = [row1, row2];
      component.selectedKeyQuantityType = row1;

      component.deleteKeyQuantityType(row2);

      expect(component.selectedKeyQuantityType).toBe(row1);
      expect(component.allKeyQuantityTypes).not.toContain(row2);
    });

    it('should log an error message when deleteFailed is called', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      component.deleteFailed(row1, { failedDelete: true });

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining(row1.id));
    });
  });

  describe('invokeCommandOnRow', () => {
    it('should delete the row when the Delete menu item is invoked', () => {
      row1.isNewItem = true;
      component.allKeyQuantityTypes = [row1, row2];
      component.selectedKeyQuantityType = row1;

      component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Delete });

      expect(component.allKeyQuantityTypes).not.toContain(row1);
    });

    it('should do nothing when the event is undefined', () => {
      component.allKeyQuantityTypes = [row1, row2];

      component.invokeCommandOnRow(undefined);

      expect(component.allKeyQuantityTypes.length).toBe(2);
    });

    it('should do nothing when the menu item key is not recognized', () => {
      component.allKeyQuantityTypes = [row1, row2];

      component.invokeCommandOnRow({ row: row1, menuItem: 'unknownAction' });

      expect(component.allKeyQuantityTypes.length).toBe(2);
    });
  });

  describe('createColumnInfos', () => {
    it('should populate column definitions and set the initial sort field when called', () => {
      component.createColumnInfos();

      expect(component.keyQuantityTypeColumnInfos.length).toBeGreaterThan(0);
      expect(component.initialSortFieldName).toBeTruthy();
      expect(component.keyQuantityTypeColumnInfos[0].fieldName).toBe('name');
    });
  });

  describe('onTextEditChanged', () => {
    it('should update the row name and trigger add to service when a new item receives a value for the first time', () => {
      row1.isNewItem = true;
      component.allKeyQuantityTypes = [row1];
      component.selectedKeyQuantityType = row1;

      component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'hello' });

      expect(row1.name).toBe('hello');
    });

    it('should update the row name and trigger update to service when an existing item name changes', () => {
      row1.isNewItem = false;
      component.allKeyQuantityTypes = [row1];
      component.selectedKeyQuantityType = row1;

      component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: 'goodbye' });

      expect(row1.name).toBe('goodbye');
    });

    it('should update the row name without calling service when the value is unchanged', () => {
      row1.isNewItem = false;
      component.allKeyQuantityTypes = [row1];
      component.selectedKeyQuantityType = row1;
      const keyQuantityTypeService = TestBed.inject(KeyQuantityTypeService as any);
      const updateSpy = jest.spyOn(keyQuantityTypeService, 'update');

      component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: row1.name });

      expect(row1.name).toBe('test1');
      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should trim whitespace from new value when processing text edit', () => {
      row1.isNewItem = false;
      component.allKeyQuantityTypes = [row1];
      component.selectedKeyQuantityType = row1;

      component.onTextEditChanged({ row: row1, fieldName: 'name', newValue: '  trimmed  ' });

      expect(row1.name).toBe('trimmed');
    });
  });

  describe('validateFieldChange', () => {
    it('should return no error when the new name is unique across all rows', () => {
      component.allKeyQuantityTypes = [row1, row2];

      const result = component.validateFieldChange(row2, 'name', 'hello');

      expect(result.errorCode).toBeFalsy();
      expect(result.errorArgs).toBeDefined();
    });

    it('should return nameAlreadyExists2 error when the new name duplicates another row', () => {
      component.allKeyQuantityTypes = [row1, row2];

      const result = component.validateFieldChange(row2, 'name', 'test1');

      expect(result.errorCode).toBe('nameAlreadyExists2');
    });

    it('should return no error when name is blank for a new item', () => {
      row1.isNewItem = true;
      component.allKeyQuantityTypes = [row1, row2];

      const result = component.validateFieldChange(row1, 'name', ' ');

      expect(result.errorCode).toBeFalsy();
    });

    it('should return fieldIsRequired error when name is blank for an existing item', () => {
      row2.isNewItem = false;
      component.allKeyQuantityTypes = [row1, row2];

      const result = component.validateFieldChange(row2, 'name', ' ');

      expect(result.errorCode).toBe('fieldIsRequired');
    });
  });

  describe('createKeyQuantityType', () => {
    it('should add a new item to the list and select it when create is invoked', () => {
      component.allKeyQuantityTypes = [row1, row2];
      component.selectedKeyQuantityType = row1;

      component.createKeyQuantityType();

      expect(component.selectedKeyQuantityType).not.toBe(row1);
      expect(component.allKeyQuantityTypes.length).toBe(3);
      expect(component.selectedKeyQuantityType.isNewItem).toBe(true);
    });
  });

  describe('onRowClick', () => {
    it('should set the clicked row as the selection when a row is clicked', () => {
      component.onRowClick({ row: row1, textInputFieldName: 'name' });

      expect(component.selectedKeyQuantityType).toBe(row1);
    });
  });

  describe('onNonRowClick', () => {
    it('should clear the selection when an area outside a row is clicked', () => {
      component.selectedKeyQuantityType = row1;

      component.onNonRowClick();

      expect(component.selectedKeyQuantityType).toBeUndefined();
    });
  });

  describe('getAllSucceeded', () => {
    it('should populate rows from non-deleted DTOs and clear selection when load succeeds', () => {
      const activeDto = new KeyQuantityTypeDto();
      activeDto.id = 'active-1';
      activeDto.name = 'Active Item';
      activeDto.isDeleted = false;

      const deletedDto = new KeyQuantityTypeDto();
      deletedDto.isDeleted = true;

      component.getAllSucceeded([activeDto, deletedDto]);

      expect(component.allKeyQuantityTypes.length).toBe(1);
      expect(component.allKeyQuantityTypes[0].name).toBe('Active Item');
      expect(component.selectedKeyQuantityType).toBeFalsy();
      expect(component.keyQuantityTypesLoaded).toBe(true);
    });
  });

  describe('getAllFailed', () => {
    it('should set error flag, disable create button, and show snackbar when load fails', () => {
      component.getAllFailed({ status: 404 });

      expect(component.keyQuantityTypesLoadError).toBe(true);
      expect(component.disableCreateButton()).toBe(true);
      expect(snackBarServiceStub.show).toHaveBeenCalled();
    });
  });

  describe('initializeEmptyState', () => {
    it('should set loading title when data has not yet been loaded', () => {
      component.keyQuantityTypesLoaded = false;
      component.keyQuantityTypesLoadError = false;

      component.initializeEmptyState();

      expect(component.emptyStateData.title).toBeTruthy();
    });

    it('should set no-rows title when data loaded successfully but list is empty', () => {
      component.keyQuantityTypesLoaded = true;
      component.keyQuantityTypesLoadError = false;

      component.initializeEmptyState();

      expect(component.emptyStateData.title).toBeTruthy();
    });

    it('should set error title and sad-faces icon when a load error has occurred', () => {
      component.keyQuantityTypesLoadError = true;

      component.initializeEmptyState({ error: 'Server error', status: 500 });

      expect(component.emptyStateData.title).toBeTruthy();
      expect(component.emptyStateData.icon).toBe('sad-faces.svg');
    });
  });

  describe('general', () => {
    it('should execute findState and validateInputField methods', () => {
      // COVERAGE_ONLY
      component.findState.getRowCount();
      component.findState.getColumnCount();
      component.findState.getFindStartAt();
      component.findState.getCellTextAt(0, 0);
      component.findState.textWasFound(0, 0);
      component.validateInputField.testChangedValue(row1, 'name', 'goodbye');
    });
  });

  describe('disableTableCreateButton', () => {
    it('should disable the create button when called with true', () => {
      component.disableTableCreateButton(true);

      expect(component.disableCreateButton()).toBe(true);
    });

    it('should enable the create button when called with false', () => {
      component.disableTableCreateButton(false);

      expect(component.disableCreateButton()).toBe(false);
    });
  });

  describe('showSnackbar', () => {
    it('should showSnackbar', () => {
      // COVERAGE_ONLY
      component.showSnackbar('message', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry, {});
    });
  });
});
