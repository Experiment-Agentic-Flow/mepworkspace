import { async, ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SystemlevelTablesComponent, LibraryType, LibraryElement } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';

import { of, Observable, throwError } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeDto, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Router, ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UiCommonModule, BsConfirmModalComponent, ConfirmModalData, BaseModalData, BsSimpleModalComponent, SnackbarEntryActionType, SnackbarEntryMessageType, DropdownItem, BsDropdownComponent, MoreMenuComponent, TextInputErrorComponent, PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { WbsComponent } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

export const systemWbsesFacadeStub = <any>{
  get allSystemWbses$() {
    return of([]);
  },
  get error$() {
    return of(undefined);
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
  updateWbsType() { },

};

const costLibraryServiceStub = <any>{
  checkWbsTypeIsInUse() { return of([]); },
  checkWbsTypeIsInUseAndOnline() { return of([]); }
}

const featureFlagsApiStub = {
  get featureFlagData$() { return of({ Twine_LaborRate: true }) },
  get flagsLoaded$() { return of(true) }
};

//TODO: Random build failure issue
describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;
  let costLibraryService: CostLibraryService;

  let showCalled = false;
  let initCalled = false;
  let showStub = () => showCalled = true;
  let initStub = (data) => initCalled = true;

  const allWbsTypeDtos: WbsTypeDto[] = [];
  //All WbsType
  let wbsType = new WbsTypeDto();
  wbsType.id = '2';
  wbsType.name = 'test';
  wbsType.order = 21;
  wbsType.parentWorkBreakDownTypeId = '1';
  wbsType.rootWorkBreakDownTypeId = '2';
  wbsType.wbsHierarchyId = '22';
  wbsType.isOnline = false;
  wbsType.isJobCostCategory = false;
  wbsType.isDefault = true;
  // wbsType.wbses = new WbsDto()
  allWbsTypeDtos.push(wbsType);

  wbsType = new WbsTypeDto();
  wbsType.id = '3';
  wbsType.name = 'test test';
  wbsType.order = 31;
  wbsType.parentWorkBreakDownTypeId = '2';
  wbsType.rootWorkBreakDownTypeId = '3';
  wbsType.wbsHierarchyId = '32';
  wbsType.isOnline = true;
  wbsType.isJobCostCategory = false;
  // wbsType.wbses = new WbsDto()
  allWbsTypeDtos.push(wbsType);

  const libraryType: LibraryType[] = [
    {
      type: 'cost',
      name: 'libraries.systemLevelTables.tableName.costTypes',
      status: true,
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.costTypeTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/costtypetable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault:false
        }
      ]
    },
    {
      type: 'wbsType',
      status: true,
      name: 'libraries.systemLevelTables.tableName.wbsTable',
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.wbsType',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/wbs/wbsType',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: true
        }, {
          id: '1',
          name: 'libraries.systemLevelTables.tableName.wbsType1',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/wbs/wbsType',
          isOnline: true,
          focused: false,
          translationNeeded: true,
          isDefault: true
        }
      ]
    },
    {
      type: 'keyQuantityTypes',
      status: true,
      name: 'libraries.systemLevelTables.tableName.keyQuantityTypes',
      translationNeeded: true,
      elements: [
        {
          id: '',
          name: 'libraries.systemLevelTables.tableName.keyQuantityTypeTable',
          createdBy: '',
          lastModified: '',
          action: 'newPage',
          route: '/libraries/cost/keyquantitytypetable',
          isOnline: false,
          focused: false,
          translationNeeded: true,
          isDefault: false,
        },
      ],
    },

  ]
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        SystemlevelTablesComponent,
        MockComponent(BsDropdownComponent),
        MoreMenuComponent,
        BsSimpleModalComponent,
        BsConfirmModalComponent,
        TextInputErrorComponent,
        PrimaryButtonComponent,

      ],
      imports: [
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
        RouterTestingModule.withRoutes([
          { path: 'libraries/wbs/wbsType', component: WbsComponent }
        ])

      ],
      providers: [
        { provide: Store }, { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: ActivatedRoute, useValue: { snapshot: { url: [{ path: 'wbsType' }] } } }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    component.libraryTypes = libraryType;
    costLibraryService = TestBed.inject(CostLibraryService);
    showCalled = false;
    initCalled = false;

    // let route = new ActivatedRoute();
    // route.snapshot.url.last().path = 'wbsType';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate undefined value', () => {
    component.setScrollContainer = undefined;
    expect(component.setScrollContainer).toBeUndefined();
  })

  it('should display required section UI items', () => {
    component.menuItems = [];
    const helper = new TestHelper(fixture.debugElement);
    component.loadCreationMenu();
    fixture.detectChanges();
    expect(component.menuItems.length).toBeGreaterThan(0);
    /*
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[2].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[3].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[4].text);
    */
    // TODO: Expectation
    //  expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.systemLevelTables.newTable'));

    const sectionTitle = helper.getElementById('system-level-tables');
    expect(sectionTitle.textContent).toBeTruthy();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['grid-icon-button']);
  });

  it('showDeleteConfirmModalData', () => {

    component.wbsTypeDeleteConfirmModal = undefined;
    component.showDeleteConfirmModalData();
    expect(showCalled).toBe(false);
    expect(initCalled).toBe(false);

    component.wbsTypeDeleteConfirmModal = new BsConfirmModalComponent();
    component.showDeleteConfirmModalData();
    expect(component.wbsTypeDeleteConfirmModal.validatorBlur({value: 'new'})).toBeTruthy();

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

    component.wbsTypeCantDeleteModal = undefined;
    component.showCantDeleteModal();
    expect(showCalled).toBe(false);
    expect(initCalled).toBe(false);

    component.wbsTypeCantDeleteModal = modal;
    component.showCantDeleteModal();
    expect(showCalled).toBe(true);
    expect(initCalled).toBe(true);
  });

  it('should close model popup on cancel', () => {
    component.confirmCancel();
    expect(component.deleteWbsTypeDto).toBeUndefined();

    component.confirmOk();
    expect(component.deleteWbsTypeDto).toBeUndefined();
  });

  it('should check onkeypress', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { key: KeyboardEventKey.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('onTabKey', () => {
    const spy = spyOn(component, 'navigateToTable')
    component.onTabKey(({ key: KeyboardEventKey.Space } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
    expect(spy).toHaveBeenCalled();

    component.onTabKey(({ key: KeyboardEventKey.Enter } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
    expect(spy).toHaveBeenCalled();

    component.onTabKey(({ key: KeyboardEventKey.Tab } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
  })

  it('navigateToTable', () => {
    //const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    //const spy = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    const table =  {
      id: '',
      name: 'libraries.systemLevelTables.tableName.wbsType',
      createdBy: '',
      lastModified: '',
      action: 'newPage',
      route: '/libraries/wbs/wbsType',
      isOnline: false,
      focused: false,
      translationNeeded: true
    };
    component.navigateToTable(table, 'type')
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true) as any);
    component.navigateToTable(table, 'wbsType')
    //expect(spy).toHaveBeenCalled();
  });

  it('showDeletePopup', () => {
    const spy = spyOn(component, 'showDeleteConfirmModalData')
    component.showDeletePopup(allWbsTypeDtos[0]);
    expect(spy).toHaveBeenCalled();
  })

  it('should close the modal popup when pressing Ok', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType')
    component.confirmOk();
    expect(spy).not.toHaveBeenCalled();

    component.deleteWbsTypeDto = allWbsTypeDtos[0];
    component.confirmOk();
    expect(spy).toHaveBeenCalled();
  });
  it('should not display delete model when check wbstype in use', () => {
    const spy = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(true) as any);
    spyOn(component, 'showCantDeleteModal')
    component.checkWbsTypeIsInUse(allWbsTypeDtos[0]);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(component.showCantDeleteModal).toHaveBeenCalled();
  });

  it('should display delete model when check wbstype not in use', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(false) as any);
    spyOn(component, 'showDeletePopup')
    component.checkWbsTypeIsInUse(allWbsTypeDtos[0]);
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(component.showDeletePopup).toHaveBeenCalled();
  });
  it('should display more menu items', () => {
    component.wbsTypeCantDeleteModal = new BsSimpleModalComponent();
    component.moreClicked('delete', allWbsTypeDtos[0]);

    const spy = spyOn(component, 'changeWbsTypeOnlineStatus')
    component.moreClicked('Enable WBS Table Sharing', allWbsTypeDtos[0]);
    expect(spy).toHaveBeenCalled();

    const spyInUse = spyOn(component, 'checkWbsTypeIsInUse')
    component.moreClicked('delete', allWbsTypeDtos[1]);
    expect(spyInUse).toHaveBeenCalled();
  });

  it('shoule be focused on expand and collapse icon', () => {
    const expandCollapseIcon = document.createElement('div');
    component.status(component.libraryTypes[0], expandCollapseIcon);
    expect(expandCollapseIcon.focus).toBeTruthy();

    const expandCollapseIcon1 = undefined;
    component.status(component.libraryTypes[0], expandCollapseIcon1);
    expect(expandCollapseIcon1).toBe(undefined);
  })

  it('onKeyUpStatus', () => {
    // let event = { stopPropagation: () => { } } as KeyboardEvent;
    //const event = jasmine.createSpyObj('event', ['stopPropagation']);

    // const spy = spyOn(event, 'stopPropagation');
    spyOn(component, 'status');
    const expandCollapseIcon = document.createElement('div');
    component.onKeyUpStatus({ key: KeyboardEventKey.Tab, stopPropagation: () => { } } as KeyboardEvent, libraryType[0], expandCollapseIcon);

    component.onKeyUpStatus({ key: KeyboardEventKey.Enter, stopPropagation: () => { } } as KeyboardEvent, libraryType[0], expandCollapseIcon);
    expect(component.status).toHaveBeenCalled();
    // expect(spy).toHaveBeenCalled();
  })

  it('cant change wbstype online status', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(true) as any);
    const spy = spyOn(component, 'showCantChangeOnlineModal')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();

    const spy2 = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], true);
    expect(spy2).toHaveBeenCalled();
  })

  it('should validate error', () => {
    const spy = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(throwError('error') as any);
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], false);
    expect(spy).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
    const wbsType = new WbsTypeDto();
    wbsType.id = "";
    wbsType.code = "";
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(throwError('error') as any);
    component.checkWbsTypeIsInUse(wbsType);
    expect(spy1).toHaveBeenCalled();
    expect(component.showSnackbar).toBeTruthy();
  })

  it('change wbstype online status', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(false) as any);
    const spy = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  })

  it('change online settings to wbs', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    spyOn(systemWbsesFacade, 'updateWbsType')
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of([allWbsTypeDtos[0]]) as any);
    const patch = new JsonPatch();
    patch.replace('isOnline', true);
    component.changeOnlineSettings(allWbsTypeDtos[0], true);
    expect(spy).toHaveBeenCalled();
    expect(systemWbsesFacade.updateWbsType).toHaveBeenCalledWith(allWbsTypeDtos[0].id, patch);
  })

  it('change online settings', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const wbsType = new WbsTypeDto();
    wbsType.id = '2';
    wbsType.name = 'test';
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$').and.returnValue(of(wbsType) as any);
    component.changeOnlineSettings(allWbsTypeDtos[0], true);
    expect(spy).toHaveBeenCalled();
  })

  it('get more menu items', () => {
    component.getMoreItems(allWbsTypeDtos[1]);
    expect(allWbsTypeDtos[1].isOnline).toBeTruthy();

    allWbsTypeDtos[0].isOnline=false;
    component.getMoreItems(allWbsTypeDtos[0]);
    expect(allWbsTypeDtos[0].isOnline).toBeFalsy();
  })
  it('should show the snackbar', () => {
    component.showSnackbar('snackbar', SnackbarEntryActionType.None, SnackbarEntryMessageType.Success);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    component.showSnackbar('snackbar', SnackbarEntryActionType.None, SnackbarEntryMessageType.Success);
    expect(component.showSnackbar).toBeTruthy();

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    // spyOn(systemWbsesFacade, 'deletedWbsType$')
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of(undefined));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('ngOnInit', () => {
    component.loading = true;
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    spyOn(systemWbsesFacade, 'loadAllSystemWbses')
    //spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    const item = new DropdownItem('wbs');
    component.ngOnInit();
    expect(systemWbsesFacade.loadAllSystemWbses).toHaveBeenCalled();
    // expect(routerSpy).toHaveBeenCalled();

    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$').and.returnValue(of(allWbsTypeDtos) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('else part with ngOnInit', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$').and.returnValue(of(undefined) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should reset to wbs page', () => {
    const entity: WbsTypeDto[] = [{ id: '1', name: 'wbs', code: '001', createdBy: 'User1', createdById: 'User1', created: new Date(), isJobCostCategory: false, lastModifiedBy: 'user1', lastModifiedById: 'user1', isOnline: true, lastModified: new Date(), order: 1, parentWorkBreakDownTypeId: null, rootWorkBreakDownTypeId: null, wbsHierarchyId: 'wbs1', isDefault: true, wbses: [],
    wbsTypeClient: WbsTypeClients.system, clientId: undefined }];
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'getSelectedWbsTypes$', 'get').and.returnValue(of(entity) as any);
    component.libraryTypes = libraryType;
    component.libraryTypes[0].translationNeeded=true;
    component.libraryTypes[0].elements[0].translationNeeded=true;
    const index = component.libraryTypes.findIndex(x => x.type = 'wbsType')
    component.libraryTypes[index].elements = [
      {
        id: '',
        name: 'libraries.systemLevelTables.tableName.wbsTable',
        createdBy: '',
        lastModified: '',
        action: 'newPage',
        route: '/libraries/wbs/wbsTable',
        isOnline: false,
        focused: false,
        translationNeeded: true,
        isDefault:true
      }, {
        id: '1',
        name: 'libraries.systemLevelTables.tableName.wbsTable1',
        createdBy: '',
        lastModified: '',
        action: 'newPage',
        route: '/libraries/wbs/wbsTable1',
        isOnline: true,
        focused: false,
        translationNeeded: true,
        isDefault: true
      }
    ];

    component.resetToSelectedWbs();
    expect(component.libraryTypes[1].type).toBe('wbsType');
  });

  it('showCantDeleteDefaultWbsTypeModal', () => {
    component.wbsTypeCantDeleteModal = undefined;
    component.showCantDeleteDefaultWbsTypeModal();
    let libraryType = new LibraryType();
    expect(libraryType.translationNeeded).toBeFalsy();

    let vlbraryElement = new LibraryElement();
    expect(vlbraryElement.translationNeeded).toBeFalsy();
    expect(component.wbsTypeCantDeleteModal).toBeUndefined();
  });

});

