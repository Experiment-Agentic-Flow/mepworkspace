import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { WbsHierarchyTableComponent, WbsMoreKeys } from './wbs-table.component';
import { RouterTestingModule } from '@angular/router/testing';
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

  const wh1 = WbsHierarchy.createSimpleHierarchy("1");

  const wh2 = WbsHierarchy.createSimpleHierarchy("2");
  const allWbsHierarchies = [wh1, wh2];

  let showCalled = false;
  let initCalled = false;  
  let showStub = () => showCalled = true;
  let initStub = (data) => initCalled = true;

  beforeEach(async() => {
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
      checkWbsTypeIsInUse() { return of([]); },
      checkWbsTypeIsInUseAndOnline() { return of([]); }
    }
    
    const licenseFacadeStub = {
      get featureFlagData$() { return of({ Twine_LaborRateTables: true }) },
      get flagsLoaded$() { return of(true) }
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
          }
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
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsHierarchyTableComponent);
    component = fixture.componentInstance;
    costLibraryService = TestBed.inject(CostLibraryService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - wbsHierarchyUpdated', () => {
    const wbsHierarchyUpdate = new WbsHierarchy();
    wbsHierarchyUpdate.id = wh1.id;
    wbsHierarchyUpdate.name = "test 1";
    wbsHierarchyUpdate.isOnline = true;
    let patch = new JsonPatch();
    patch.replace("isOnline", true)

    component.allWbsHierarchies = [wh1, wh2];
    component.selectedWbsHierarchy = wh1;

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of({wbsHierarchy: wbsHierarchyUpdate, patch: patch}) as any);
    component.setupWbsLoadSave();
    expect(wh1.id).toBe(wbsHierarchyUpdate.id);
    expect(wh1.isOnline).toBe(wbsHierarchyUpdate.isOnline);
  });

  it('should loadFailed', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.selectedWbsHierarchy = wh1;

    const spy = jest.spyOn(component, 'loadFailed');

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    jest.spyOn(wbsLoadSaveStub, 'wbsHierarchiesLoadFailed$', 'get').mockReturnValue(of({error: {}}) as any);
    component.setupWbsLoadSave();
    expect(spy).toHaveBeenCalled();
  });

  it('should deleteSucceeded', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.wbsHierarchyToDelete = wh1;

    const spy = jest.spyOn(component, 'deleteSucceeded');

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of("1") as any);
    component.setupWbsLoadSave();
    expect(spy).toHaveBeenCalled();
  });

  it('should deleteFailed', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.wbsHierarchyToDelete = wh1;

    const spy = jest.spyOn(component, 'deleteFailed');

    const failure = {id: wh1.id, error: { error: {}}}
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleteFailed$', 'get').mockReturnValue(of(failure) as any);
    component.setupWbsLoadSave();
    expect(spy).toHaveBeenCalled();
  });

  it('should deleteWbsHierarchy', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.selectedWbsHierarchy = wh1;
    component.deleteSucceeded(wh1);
    expect(component.selectedWbsHierarchy).toBe(wh2);

    component.allWbsHierarchies = [wh1, wh2];
    component.selectedWbsHierarchy = wh1;
    component.deleteSucceeded(wh2);
    expect(component.selectedWbsHierarchy).toBe(wh1);

    component.deleteFailed(wh1, { failedDelete: true });

    // coverage
    component.invokeCommandOnRow(undefined);
    component.invokeCommandOnRow({ row: wh1, menuItem: MoreKeys.Delete });
    component.invokeCommandOnRow({ row: wh1, menuItem: '' });
  });

  it('should invokeCommandOnRow', () => {
    component.allWbsHierarchies = [wh1, wh2];  
    
    const spy = jest.spyOn(component, 'changeWbsTypeOnlineStatus')
    component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.TurnOn });
    expect(spy).toHaveBeenCalledTimes(1);
    component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.TurnOff  });
    expect(spy).toHaveBeenCalledTimes(2);

    component.selectedWbsHierarchy = wh1;
    component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.Down  });
    expect(component.selectedWbsHierarchy).toBe(wh2);
    component.invokeCommandOnRow({row: wh2, menuItem: MoreKeys.Up  });
    expect(component.selectedWbsHierarchy).toBe(wh1);    
  });

  it('should navigate', () => {
    component.allWbsHierarchies = [wh1, wh2];  
    const spy = jest.spyOn(component, "navigateTo");

    component.onRowClick({row: wh1, textInputFieldName: ""});
    expect(spy).toHaveBeenCalledTimes(1);

    component.createWbsHierarchy();
    expect(spy).toHaveBeenCalledTimes(2);

    component.onNonRowClick();
    expect(component.selectedWbsHierarchy ).toBeUndefined();
  });

  describe('should wbsHierarchyGetRowToggleInfo ', () => {
    it('should return data with correct toggleIsOn', () => {
      let result = component.wbsHierarchyGetRowToggleInfo({ isOnline: false} as WbsHierarchy);
      expect(result.toggleIsOn).toBeFalsy();
      result = component.wbsHierarchyGetRowToggleInfo({ isOnline: true} as WbsHierarchy);
      expect(result.toggleIsOn).toBeTruthy();
    });
  });


  it('should createColumnInfos', () => {
    component.createColumnInfos();
    expect(component.wbsHierarchyColumnInfos.length).toBeGreaterThan(0);
    expect(component.initialSortFieldName).toBeTruthy();
  });

  it('should initializeEmptyState', () => {
    component.initializeEmptyState();
    expect(component.emptyStateData.title).toBeTruthy();
  });

  it('should execute findState methods', () => {
    component.findState.getRowCount();
    component.findState.getColumnCount();
    component.findState.getFindStartAt();
    component.findState.getCellTextAt(0, 0);
    component.findState.textWasFound(0, 0);
  });

  it('should check create button status', () => {
    component.disableTableCreateButton(true);
    expect(component.disableCreateButton).toBe(true);

    component.disableTableCreateButton(false);
    expect(component.disableCreateButton).toBe(false);
  })

  it('showCantDeleteDefaultWbsTypeModal', () => {
    component.wbsTypeCantDeleteModal = undefined;
    component.showCantDeleteDefaultWbsTypeModal();
    expect(component.wbsTypeCantDeleteModal).toBeUndefined();
  });

  it('cant change wbstype online status', () => {
    const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(of(true) as any);
    const spy = jest.spyOn(component, 'showCantChangeOnlineModal')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();

    const spy2 = jest.spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], true);
    expect(spy2).toHaveBeenCalled();
  })

  it('should validate error', () => {
    const spy = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(throwError('error') as any);
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
    const wbsType = new WbsTypeDto();
    wbsType.id = "";
    wbsType.code = "";
    const wbsHiearchy = new WbsHierarchy(wbsType);
    const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(throwError('error') as any);
    component.promptForDelete(wbsHiearchy);
    expect(spy1).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
  })

  it('change wbstype online status', () => {
    const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').mockReturnValue(of(false) as any);
    const spy = jest.spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  })

  it('change online settings to wbs', () => {
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    jest.spyOn(wbsLoadSaveStub, 'updateWbsHierarchy');

    const patch = new JsonPatch();
    patch.replace('isOnline', true);

    const spy = jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of({ wbsType: allWbsHierarchies[0], patch: patch}) as any);

    component.changeOnlineSettings(allWbsHierarchies[0], true);
    //expect(spy).toHaveBeenCalled();
    expect(wbsLoadSaveStub.updateWbsHierarchy).toHaveBeenCalledWith(allWbsHierarchies[0], patch);
  })

  it('showDeleteConfirmModalData', () => {

    showCalled = false;
    initCalled = false;
    expect(initCalled).toBe(false);    
    
    component.wbsTypeDeleteConfirmModal = undefined;
    component.showDeleteConfirmModalData();
    
    expect(showCalled).toBe(false);
    expect(initCalled).toBe(false);

    component.wbsTypeDeleteConfirmModal = new BsConfirmModalComponent();
    component.showDeleteConfirmModalData();
    expect(component.wbsTypeDeleteConfirmModal.validatorBlur({value: 'new'})).toBeTruthy();

    showCalled = false;
    initCalled = false;
    component.wbsTypeDeleteConfirmModal.show = showStub;
    component.wbsTypeDeleteConfirmModal.init = initStub;
    component.showDeleteConfirmModalData();
    expect(showCalled).toBe(true);
    expect(initCalled).toBe(true);

  });

  it('showCantChangeOnlineModal', () => {
    const modal = new BsSimpleModalComponent();
    modal.show = showStub;
    modal.init = initStub;

    showCalled = false;
    initCalled = false;
    component.wbsTypeCantChangeOnlineModal = undefined;
    component.showCantChangeOnlineModal();
    expect(showCalled).toBe(false);
    expect(initCalled).toBe(false);

    component.wbsTypeCantChangeOnlineModal = modal;
    component.showCantChangeOnlineModal();
    expect(showCalled).toBe(true);
    expect(initCalled).toBe(true);
  });

  it('showCantDeleteModal', () => {
    const modal = new BsSimpleModalComponent();
    modal.show = showStub;
    modal.init = initStub;

    // component.wbsTypeCantDeleteModal = undefined;
    // component.showCantDeleteModal();
    // expect(showCalled).toBe(false);
    // expect(initCalled).toBe(false);

    component.wbsTypeCantDeleteModal = modal;
    component.showCantDeleteModal();
    expect(showCalled).toBe(true);
    expect(initCalled).toBe(true);
  });

  it('should close model popup on cancel', () => {
    component.deleteWbsConfirmCancel();
    expect(component.wbsHierarchyToDelete).toBeUndefined();

    component.deleteWbsConfirmOk();
    expect(component.wbsHierarchyToDelete).toBeUndefined();
  });


  it('showDeletePopup', () => {
    const spy = jest.spyOn(component, 'showDeleteConfirmModalData')
    component.showDeletePopup(allWbsHierarchies[0]);
    expect(spy).toHaveBeenCalled();
  })

  it('should close the modal popup when pressing Ok', () => {
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const spy = jest.spyOn(wbsLoadSaveStub, 'deleteWbsHierarchy')
    component.deleteWbsConfirmOk();
    expect(spy).not.toHaveBeenCalled();

    component.wbsHierarchyToDelete = allWbsHierarchies[0];
    component.deleteWbsConfirmOk();
    expect(spy).toHaveBeenCalled();
  });
  it('should not display delete model when check wbstype in use', () => {
    const spy = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(of(true) as any);
    jest.spyOn(component, 'showCantDeleteModal')
    component.promptForDelete(allWbsHierarchies[0]);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(component.showCantDeleteModal).toHaveBeenCalled();
  });

  it('should display delete model when check wbstype not in use', () => {
    const spy1 = jest.spyOn(costLibraryService, 'checkWbsTypeIsInUse').mockReturnValue(of(false) as any);
    jest.spyOn(component, 'showDeletePopup')
    component.promptForDelete(allWbsHierarchies[0]);
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(component.showDeletePopup).toHaveBeenCalled();
  });  
});
