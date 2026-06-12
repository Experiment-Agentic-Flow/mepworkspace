import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { WbsHierarchyTableComponent, WbsMoreKeys } from './wbs-table.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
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
  BsConfirmModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('WbsHierarchyTableComponent', () => {
  let component: WbsHierarchyTableComponent;
  let fixture: ComponentFixture<WbsHierarchyTableComponent>;
  let costLibraryService: CostLibraryService;

  const wh1 = WbsHierarchy.createSimpleHierarchy('1');
  const wh2 = WbsHierarchy.createSimpleHierarchy('2');
  const allWbsHierarchies = [wh1, wh2];

  beforeEach(async () => {
    wh1.id = '1';
    wh1.name = 'test1';
    wh1.lastModified = new Date();

    wh2.id = '2';
    wh2.name = 'test2';
    wh2.lastModified = new Date();

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    const costLibraryServiceStub = <any>{
      checkWbsTypeIsInUse() {
        return of([]);
      },
      checkWbsTypeIsInUseAndOnline() {
        return of([]);
      },
    };

    const licenseFacadeStub = {
      get featureFlagData$() {
        return of({ Twine_LaborRateTables: true });
      },
      get flagsLoaded$() {
        return of(true);
      },
    };

    await TestBed.configureTestingModule({
      imports: [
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
        WbsHierarchyTableComponent,
        PrimaryButtonComponent,
        BreadcrumbComponent,
        MockComponent(TableComponent),
        SpinnerComponent,
        BsSimpleModalComponent,
        TextInputComponent,
        TextInputErrorComponent,
        MockComponent(MoreMenuComponent),
      ],
      providers: [
        { provide: Store },
        WbsLoadSaveServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(WbsHierarchyTableComponent);
    component = fixture.componentInstance;
    costLibraryService = TestBed.inject(CostLibraryService);

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setupWbsLoadSave', () => {
    it('should update the hierarchy when the update stream emits', () => {
      const wbsHierarchyUpdate = new WbsHierarchy();
      wbsHierarchyUpdate.id = wh1.id;
      wbsHierarchyUpdate.name = 'test 1';
      wbsHierarchyUpdate.isOnline = true;
      const patch = new JsonPatch();
      patch.replace('isOnline', true);

      component.allWbsHierarchies = [wh1, wh2];
      component.selectedWbsHierarchy = wh1;

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of({ wbsHierarchy: wbsHierarchyUpdate, patch }) as any);
      component.setupWbsLoadSave();
      expect(wh1.id).toBe(wbsHierarchyUpdate.id);
      expect(wh1.isOnline).toBe(wbsHierarchyUpdate.isOnline);
    });

    it('should call loadFailed when the load failure stream emits', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.selectedWbsHierarchy = wh1;

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchiesLoadFailed$', 'get').mockReturnValue(of({ error: {} }) as any);
      component.setupWbsLoadSave();
      expect(component.wbsHierarchiesLoadFailed).toBe(true);
      expect(component.disableCreateButton).toBe(true);
    });

    it('should call clearLoadHierarchiesFailed when load failure stream emits', () => {
      // Covers the rename from clearLoadHierarchyFailed to clearLoadHierarchiesFailed
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearLoadHierarchiesFailed');
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchiesLoadFailed$', 'get').mockReturnValue(of({ error: {} }) as any);

      component.setupWbsLoadSave();

      expect(clearSpy).toHaveBeenCalled();
    });

    it('should call deleteSucceeded when the deleted stream emits', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.wbsHierarchyToDelete = wh1;

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of('1') as any);
      component.setupWbsLoadSave();
      expect(component.allWbsHierarchies.length).toBe(1);
      expect(component.allWbsHierarchies).not.toContain(wh1);
    });

    it('should call deleteFailed when the delete failure stream emits', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.wbsHierarchyToDelete = wh1;

      const failure = { id: wh1.id, error: { error: {} } };
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleteFailed$', 'get').mockReturnValue(of(failure) as any);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearDeleteWbsHierarchyFailed');
      component.setupWbsLoadSave();
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('wbsHierarchyGetRowToggleInfo', () => {
    it('should return toggle state when the row is online or offline', () => {
      let result = component.wbsHierarchyGetRowToggleInfo({ isOnline: false } as WbsHierarchy);
      expect(result.toggleIsOn).toBeFalsy();
      result = component.wbsHierarchyGetRowToggleInfo({ isOnline: true } as WbsHierarchy);
      expect(result.toggleIsOn).toBeTruthy();
    });
  });

  describe('createColumnInfos', () => {
    it('should build the table columns when column info is created', () => {
      component.createColumnInfos();
      expect(component.wbsHierarchyColumnInfos.length).toBeGreaterThan(0);
      expect(component.initialSortFieldName).toBeTruthy();
    });
  });

  describe('initializeEmptyState', () => {
    it('should set the loading empty state when no data has loaded yet', () => { // COVERAGE_ONLY
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBeTruthy();
    });
  });

  describe('initializeFindState', () => {
    it('should execute the find state callbacks when search helpers are invoked', () => { // COVERAGE_ONLY
      component.allWbsHierarchies = [wh1, wh2];
      component.selectedWbsHierarchy = wh1;

      expect(component.findState.getRowCount()).toBe(2);
      expect(component.findState.getColumnCount()).toBe(1);
      expect(component.findState.getFindStartAt()).toEqual({ rowIndex: 0, columnIndex: 0 });
      expect(component.findState.getCellTextAt(0, 0)).toBe(wh1.name);
      expect(component.findState.getCellTextAt(99, 0)).toBe('');

      component.findState.textWasFound(1, 0);
      expect(component.selectedWbsHierarchy).toBe(wh2);
    });
  });

  describe('disableTableCreateButton', () => {
    it('should toggle the create button when an error is present or cleared', () => {
      component.disableTableCreateButton(true);
      expect(component.disableCreateButton).toBe(true);

      component.disableTableCreateButton(false);
      expect(component.disableCreateButton).toBe(false);
    });
  });

  describe('changeWbsTypeOnlineStatus', () => {
    it('should show the warning modal when the WBS type is in use and going offline', () => {
      const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(of(true) as any);
      const spy = jest.spyOn(component, 'showCantChangeOnlineModal');
      component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
      expect(spy).toHaveBeenCalled();
      expect(spy1).toHaveBeenCalled();

      const spy2 = jest.spyOn(component, 'changeOnlineSettings');
      component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], true);
      expect(spy2).toHaveBeenCalled();
    });

    it('should change online settings when the WBS type can go offline', () => {
      const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(of(false) as any);
      const spy = jest.spyOn(component, 'changeOnlineSettings');
      component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
      expect(spy).toHaveBeenCalled();
      expect(spy1).toHaveBeenCalled();
    });
  });

  describe('changeOnlineSettings', () => {
    it('should update the hierarchy through the load/save service when online changes', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'updateWbsHierarchy');

      const patch = new JsonPatch();
      patch.replace('isOnline', true);

      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of({ wbsType: allWbsHierarchies[0], patch }) as any);

      component.changeOnlineSettings(allWbsHierarchies[0], true);
      expect(wbsLoadSaveStub.updateWbsHierarchy).toHaveBeenCalledWith(allWbsHierarchies[0], patch);
    });
  });

  describe('promptForDelete', () => {
    it('should show the cant delete modal when the WBS type is in use', () => {
      const spy = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(of(true) as any);
      jest.spyOn(component, 'showCantDeleteModal');
      component.promptForDelete(allWbsHierarchies[0]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.showCantDeleteModal).toHaveBeenCalled();
    });

    it('should show the delete popup when the WBS type is not in use', () => {
      const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(of(false) as any);
      jest.spyOn(component, 'showDeletePopup');
      component.promptForDelete(allWbsHierarchies[0]);
      fixture.detectChanges();
      expect(spy1).toHaveBeenCalled();
      expect(component.showDeletePopup).toHaveBeenCalled();
    });
  });

  describe('showDeleteConfirmModalData', () => {
    it('should initialize and show the delete confirm modal when it exists', () => {
      component.wbsTypeDeleteConfirmModal = undefined;
      component.showDeleteConfirmModalData();

      component.wbsTypeDeleteConfirmModal = new BsConfirmModalComponent();
      component.showDeleteConfirmModalData();
      expect(component.wbsTypeDeleteConfirmModal.validatorBlur({ value: 'new' })).toBeTruthy();

      const showFn = jest.fn();
      const initFn = jest.fn();
      component.wbsTypeDeleteConfirmModal.show = showFn;
      component.wbsTypeDeleteConfirmModal.init = initFn;
      component.showDeleteConfirmModalData();
      expect(showFn).toHaveBeenCalled();
      expect(initFn).toHaveBeenCalled();
    });
  });

  describe('showCantChangeOnlineModal', () => {
    it('should initialize and show the offline warning modal when it exists', () => {
      const showFn = jest.fn();
      const initFn = jest.fn();
      const modal = new BsSimpleModalComponent();
      modal.show = showFn;
      modal.init = initFn;

      component.wbsTypeCantChangeOnlineModal = undefined;
      component.showCantChangeOnlineModal();
      expect(showFn).not.toHaveBeenCalled();
      expect(initFn).not.toHaveBeenCalled();

      component.wbsTypeCantChangeOnlineModal = modal;
      component.showCantChangeOnlineModal();
      expect(showFn).toHaveBeenCalled();
      expect(initFn).toHaveBeenCalled();
    });
  });

  describe('showCantDeleteModal', () => {
    it('should initialize and show the delete warning modal when it exists', () => {
      const showFn = jest.fn();
      const initFn = jest.fn();
      const modal = new BsSimpleModalComponent();
      modal.show = showFn;
      modal.init = initFn;

      component.wbsTypeCantDeleteModal = modal;
      component.showCantDeleteModal();
      expect(showFn).toHaveBeenCalled();
      expect(initFn).toHaveBeenCalled();
    });
  });

  describe('showCantDeleteDefaultWbsTypeModal', () => {
    it('should leave the modal untouched when no default-delete modal is available', () => { // COVERAGE_ONLY
      component.wbsTypeCantDeleteModal = undefined;
      component.showCantDeleteDefaultWbsTypeModal();
      expect(component.wbsTypeCantDeleteModal).toBeUndefined();
    });
  });

  describe('showDeletePopup', () => {
    it('should open the delete confirmation flow when delete is requested', () => {
      const spy = jest.spyOn(component, 'showDeleteConfirmModalData');
      component.showDeletePopup(allWbsHierarchies[0]);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('deleteWbsConfirmOk', () => {
    it('should delete the selected hierarchy when one is queued for deletion', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'deleteWbsHierarchy');
      component.deleteWbsConfirmOk();
      expect(spy).not.toHaveBeenCalled();

      component.wbsHierarchyToDelete = allWbsHierarchies[0];
      component.deleteWbsConfirmOk();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('navigateTo', () => {
    it('should navigate when a row is clicked or create is requested', () => {
      component.allWbsHierarchies = [wh1, wh2];
      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

      component.onRowClick({ row: wh1, textInputFieldName: '' });
      expect(spy).toHaveBeenCalledWith(['wbs/edit/' + wh1.id]);
      expect(component.selectedWbsHierarchy).toBe(wh1);

      component.createWbsHierarchy();
      expect(spy).toHaveBeenCalledWith(['wbs/create']);
      expect(spy).toHaveBeenCalledTimes(2);

      component.onNonRowClick();
      expect(component.selectedWbsHierarchy).toBeUndefined();
    });
  });

  describe('deleteSucceeded', () => {
    it('should select the next item when the selected hierarchy is deleted', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.selectedWbsHierarchy = wh1;
      component.deleteSucceeded(wh1);
      expect(component.allWbsHierarchies.length).toBe(1);
      expect(component.selectedWbsHierarchy).toBe(wh2);
    });

    it('should keep the current selection when a different hierarchy is deleted', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.selectedWbsHierarchy = wh1;
      component.deleteSucceeded(wh2);
      expect(component.allWbsHierarchies.length).toBe(1);
      expect(component.selectedWbsHierarchy).toBe(wh1);
    });
  });

  describe('deleteFailed', () => {
    it('should clear delete failure state when a delete fails', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const clearSpy = jest.spyOn(wbsLoadSaveStub, 'clearDeleteWbsHierarchyFailed');
      component.deleteFailed(wh1, { failedDelete: true });
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('invokeCommandOnRow', () => {
    it('should do nothing when event is undefined or row is missing', () => {
      const spy = jest.spyOn(component, 'changeWbsTypeOnlineStatus');
      component.invokeCommandOnRow(undefined);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should prompt for delete when the delete command is issued on a non-default row', () => {
      component.allWbsHierarchies = [wh1, wh2];
      wh1.isDefault = false;
      const spy = jest.spyOn(component, 'promptForDelete');
      component.invokeCommandOnRow({ row: wh1, menuItem: WbsMoreKeys.deleteWbsHierarchy });
      expect(component.wbsHierarchyToDelete).toBe(wh1);
      expect(spy).toHaveBeenCalledWith(wh1);
    });

    it('should show cant delete default modal when the delete command is issued on a default row', () => {
      component.allWbsHierarchies = [wh1, wh2];
      wh1.isDefault = true;
      const spy = jest.spyOn(component, 'showCantDeleteDefaultWbsTypeModal');
      component.invokeCommandOnRow({ row: wh1, menuItem: WbsMoreKeys.deleteWbsHierarchy });
      expect(spy).toHaveBeenCalled();
    });

    it('should navigate selection up when the Up command is invoked', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.invokeCommandOnRow({ row: wh2, menuItem: MoreKeys.Up });
      expect(component.selectedWbsHierarchy).toBe(wh1);
    });

    it('should navigate selection down when the Down command is invoked', () => {
      component.allWbsHierarchies = [wh1, wh2];
      component.invokeCommandOnRow({ row: wh1, menuItem: MoreKeys.Down });
      expect(component.selectedWbsHierarchy).toBe(wh2);
    });
  });

  describe('general', () => {
    it('should show errors when service checks fail', () => {
      const spy = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(throwError('error') as any);
      component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
      expect(spy).toHaveBeenCalled();
      expect(component.showSnackbar).toBeTruthy();
      const wbsType = new WbsTypeDto();
      wbsType.id = '';
      wbsType.code = '';
      const wbsHiearchy = new WbsHierarchy(wbsType);
      const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(throwError('error') as any);
      component.promptForDelete(wbsHiearchy);
      expect(spy1).toHaveBeenCalled();
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('deleteWbsConfirmCancel', () => {
    it('should cancel or keep the delete target when the modal is closed', () => {
      component.deleteWbsConfirmCancel();
      expect(component.wbsHierarchyToDelete).toBeUndefined();

      component.deleteWbsConfirmOk();
      expect(component.wbsHierarchyToDelete).toBeUndefined();
    });
  });
});
