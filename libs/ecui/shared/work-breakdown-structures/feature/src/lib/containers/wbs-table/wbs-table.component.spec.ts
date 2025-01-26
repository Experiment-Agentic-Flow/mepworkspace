import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsHierarchyTableComponent, WbsMoreKeys } from './wbs-table.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CostLibraryConfig, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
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
      get featureFlagData$() { return of({ Twine_LaborRate: true }) },
      get flagsLoaded$() { return of(true) }
    };
    
    await TestBed.configureTestingModule({
      declarations: [
        WbsHierarchyTableComponent,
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
      ],
      providers: [
        { provide: Store },
        WbsLoadSaveServiceStub.provide(),
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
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

    // const wh = wh1;
    // expect(wh.id).toBe(wh1.id);
    // expect(wh.name).toBe(wh.name);
    // expect(wh.lastModified).toBe(wh.lastModified);

    // wh.id = '2';
    // wh.name = 'test2';
    // wh.lastModified = new Date();
    // expect(wh.id).toBe(wh.id);
    // expect(wh.name).toBe(wh.name);
    // expect(wh.lastModified).toBe(wh.lastModified);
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
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').and.returnValue(of({wbsHierarchy: wbsHierarchyUpdate, patch: patch}) as any);
    component.setupWbsLoadSave();
    expect(wh1.id).toBe(wbsHierarchyUpdate.id);
    expect(wh1.isOnline).toBe(wbsHierarchyUpdate.isOnline);
  });

  it('should loadFailed', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.selectedWbsHierarchy = wh1;

    const spy = spyOn(component, 'loadFailed').and.callThrough();

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchiesLoadFailed$', 'get').and.returnValue(of({error: {}}) as any);
    component.setupWbsLoadSave();
    expect(spy).toHaveBeenCalled();
  });

  it('should deleteSucceeded', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.wbsHierarchyToDelete = wh1;

    const spy = spyOn(component, 'deleteSucceeded').and.callThrough();

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyDeleted$', 'get').and.returnValue(of("1") as any);
    component.setupWbsLoadSave();
    expect(spy).toHaveBeenCalled();
  });

  it('should deleteFailed', () => {
    component.allWbsHierarchies = [wh1, wh2];
    component.wbsHierarchyToDelete = wh1;

    const spy = spyOn(component, 'deleteFailed').and.callThrough();

    const failure = {id: wh1.id, error: { error: {}}}
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyDeleteFailed$', 'get').and.returnValue(of(failure) as any);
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
    
    const spy = spyOn(component, 'changeWbsTypeOnlineStatus')

    // component.invokeCommandOnRow({row: wh1, menuItem: WbsMoreKeys.statusOnline });
    // expect(spy).toHaveBeenCalledTimes(1);
    // component.invokeCommandOnRow({row: wh1, menuItem: WbsMoreKeys.statusOffline  });
    // expect(spy).toHaveBeenCalledTimes(2);
    // component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.TurnOn });
    // expect(spy).toHaveBeenCalledTimes(3);
    // component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.TurnOff  });
    // expect(spy).toHaveBeenCalledTimes(4);

    component.selectedWbsHierarchy = wh1;
    component.invokeCommandOnRow({row: wh1, menuItem: MoreKeys.Down  });
    expect(component.selectedWbsHierarchy).toBe(wh2);
    component.invokeCommandOnRow({row: wh2, menuItem: MoreKeys.Up  });
    expect(component.selectedWbsHierarchy).toBe(wh1);    
  });

  it('should navigate', () => {
    component.allWbsHierarchies = [wh1, wh2];  
    const spy = spyOn(component, "navigateTo");

    component.onRowClick({row: wh1, textInputFieldName: ""});
    expect(spy).toHaveBeenCalledTimes(1);

    component.createWbsHierarchy();
    expect(spy).toHaveBeenCalledTimes(2);

    component.onNonRowClick();
    expect(component.selectedWbsHierarchy ).toBeUndefined();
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
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(true) as any);
    const spy = spyOn(component, 'showCantChangeOnlineModal')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();

    const spy2 = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], true);
    expect(spy2).toHaveBeenCalled();
  })

  it('should validate error', () => {
    const spy = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(throwError('error') as any);
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
    const wbsType = new WbsTypeDto();
    wbsType.id = "";
    wbsType.code = "";
    const wbsHiearchy = new WbsHierarchy(wbsType);
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(throwError('error') as any);
    component.promptForDelete(wbsHiearchy);
    expect(spy1).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
  })

  it('change wbstype online status', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(false) as any);
    const spy = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsHierarchies[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  })

  it('change online settings to wbs', () => {
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOn(wbsLoadSaveStub, 'updateWbsHierarchy');

    const patch = new JsonPatch();
    patch.replace('isOnline', true);

    const spy = spyOnProperty(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').and.returnValue(of({ wbsType: allWbsHierarchies[0], patch: patch}) as any);

    component.changeOnlineSettings(allWbsHierarchies[0], true);
    //expect(spy).toHaveBeenCalled();
    expect(wbsLoadSaveStub.updateWbsHierarchy).toHaveBeenCalledWith(allWbsHierarchies[0], patch);
  })
/*
  it('change online settings', () => {
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSave);
    const wbsType = new WbsTypeDto();
    wbsType.id = '2';
    wbsType.name = 'test';
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$').and.returnValue(of(wbsType) as any);
    component.changeOnlineSettings(allWbsHierarchies[0], true);
    expect(spy).toHaveBeenCalled();
  })
*/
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
    const spy = spyOn(component, 'showDeleteConfirmModalData')
    component.showDeletePopup(allWbsHierarchies[0]);
    expect(spy).toHaveBeenCalled();
  })

  it('should close the modal popup when pressing Ok', () => {
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const spy = spyOn(wbsLoadSaveStub, 'deleteWbsHierarchy')
    component.deleteWbsConfirmOk();
    expect(spy).not.toHaveBeenCalled();

    component.wbsHierarchyToDelete = allWbsHierarchies[0];
    component.deleteWbsConfirmOk();
    expect(spy).toHaveBeenCalled();
  });
  it('should not display delete model when check wbstype in use', () => {
    const spy = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(true) as any);
    spyOn(component, 'showCantDeleteModal')
    component.promptForDelete(allWbsHierarchies[0]);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(component.showCantDeleteModal).toHaveBeenCalled();
  });

  it('should display delete model when check wbstype not in use', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(false) as any);
    spyOn(component, 'showDeletePopup')
    component.promptForDelete(allWbsHierarchies[0]);
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(component.showDeletePopup).toHaveBeenCalled();
  });  
});
