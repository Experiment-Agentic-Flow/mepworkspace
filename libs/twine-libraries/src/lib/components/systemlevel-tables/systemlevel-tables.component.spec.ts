import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemlevelTablesComponent, LibraryType } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from '../../common/twine-common.module';
import { TestHelper } from '../../../test/TestHelper';
import { SystemwbsesFacade, WbsTypeEntities } from '@hcworkspace/twine-persist';
import { of, Observable } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { CostLibraryService } from '@hcworkspace/twine-persist';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { BsConfirmModalComponent, ConfirmModalData } from '../../common/modals/bs-confirm-modal.component';
import { Key } from '@grapecity/wijmo';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { WbsTypeDto, WbsTypeClients } from '@hcworkspace/twine-persist';
import { WbsDto } from '@hcworkspace/twine-persist';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { Router, ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';
import { DropdownItem } from '../../common/BaseDropdown';
import { JsonPatch } from '@hcworkspace/twine-persist';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { concatMap } from 'rxjs/operators';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

export const systemWbsesFacadeStub = <any>{
  get allSystemWbses$() {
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
  updateWbsType() { },

};

const costLibraryServiceStub = <any>{
  checkWbsTypeIsInUse() { return of([]); },
  checkWbsTypeIsInUseAndOnline() { return of([]); }
}

describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;
  let costLibraryService: CostLibraryService;


  let allWbsTypeDtos: WbsTypeDto[] = [];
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

  let libraryType: LibraryType[] = [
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
    }
  ]
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SystemlevelTablesComponent],
      imports: [
        RouterTestingModule,
        MatIconModule,
        TwineCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store }, { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: ActivatedRoute, useValue: { snapshot: { url: [{ path: 'wbsType' }] } } }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    component.libraryTypes = libraryType;
    costLibraryService = TestBed.get(CostLibraryService);
    // let route = new ActivatedRoute();
    // route.snapshot.url.last().path = 'wbsType';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required section UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    let elementBsDropdown = helper.getElementById('new-library-text-button');
    expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    /*
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[2].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[3].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[4].text);
    */
    // TODO: Expectation
    //  expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.systemLevelTables.newTable'));

    let sectionTitle = helper.getElementById('system-level-tables');
    expect(sectionTitle.textContent).toBeTruthy();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['grid-icon-button']);
  });

  it('showConfirmModalData', () => {
    const data = new BsConfirmModalComponent();
    const data1 = new ConfirmModalData();
    component.showConfirmModalData();
    expect(component.wbsTypeDeleteConfirmModal.show).toBeTruthy();

    component.wbsTypeDeleteConfirmModal = undefined;
    component.showConfirmModalData();
    expect(component.wbsTypeDeleteConfirmModal).toBe(undefined);
  });

  it('showCantChangeOnlineModal', () => {
    const data = new BaseModalData();
    component.showCantChangeOnlineModal();
    expect(component.wbsTypeCantChangeOnlineModal.show).toBeTruthy();

    component.wbsTypeCantChangeOnlineModal = undefined;
    component.showCantChangeOnlineModal();
    expect(component.wbsTypeCantChangeOnlineModal).toBe(undefined);
  });

  it('showCantDeleteModal', () => {
    const data = new BaseModalData();
    component.showCantDeleteModal();
    expect(component.wbsTypeCantDeleteModal.show).toBeTruthy();

    component.wbsTypeCantDeleteModal = undefined;
    component.showCantDeleteModal();
    expect(component.wbsTypeCantDeleteModal).toBe(undefined);
  });

  it('should close model popup on cancel', () => {
    component.confirmCancel();
    expect(component.deleteWbsTypeDto).toBeUndefined();

    component.confirmOk();
    expect(component.deleteWbsTypeDto).toBeUndefined();
  });

  it('should check onkeypress', () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('onTabKey', () => {
    const spy = spyOn(component, 'navigateToTable')
    component.onTabKey(({ keyCode: 13 } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
    expect(spy).toHaveBeenCalled();

    component.onTabKey(({ keyCode: 32 } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
    expect(spy).toHaveBeenCalled();

    component.onTabKey(({ keyCode: 16 } as KeyboardEvent), component.libraryTypes.find(i => i.elements), component.libraryTypes[0].type);
  })

  it('navigateToTable', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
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
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.returnValue(true);
    component.navigateToTable(table, 'wbsType')
    expect(spy).toHaveBeenCalled();

    
    component.navigateToTable(table, 'wbsType')
    expect(routerSpy).toHaveBeenCalled();
  });

  it('showDeletePopup', () => {
    const spy = spyOn(component, 'showConfirmModalData')
    component.showDeletePopup(allWbsTypeDtos[0]);
    expect(spy).toHaveBeenCalled();
  })

  it('should close the modal popup when pressing Ok', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType')
    component.confirmOk();
    expect(spy).not.toHaveBeenCalled();

    component.deleteWbsTypeDto = allWbsTypeDtos[0];
    component.confirmOk();
    expect(spy).toHaveBeenCalled();
  });
  it('should not display delete model when check wbstype in use', () => {
    const spy = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(true));
    spyOn(component, 'showCantDeleteModal')
    component.checkWbsTypeIsInUse(allWbsTypeDtos[0]);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(component.showCantDeleteModal).toHaveBeenCalled();
  });

  it('should display delete model when check wbstype not in use', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUse').and.returnValue(of(false));
    spyOn(component, 'showDeletePopup')
    component.checkWbsTypeIsInUse(allWbsTypeDtos[0]);
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(component.showDeletePopup).toHaveBeenCalled();
  });
  it('should display more menu items', () => {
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
    component.onKeyUpStatus({ keyCode: Key.Tab, stopPropagation: () => { } } as KeyboardEvent, libraryType[0], expandCollapseIcon);

    component.onKeyUpStatus({ keyCode: Key.Enter, stopPropagation: () => { } } as KeyboardEvent, libraryType[0], expandCollapseIcon);
    expect(component.status).toHaveBeenCalled();
    // expect(spy).toHaveBeenCalled();
  })

  it('cant change wbstype online status', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(true));
    const spy = spyOn(component, 'showCantChangeOnlineModal')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();

    const spy2 = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], true);
    expect(spy2).toHaveBeenCalled();
  })


  it('change wbstype online status', () => {
    const spy1 = spyOn(costLibraryService, 'checkWbsTypeIsInUseAndOnline').and.returnValue(of(false));
    const spy = spyOn(component, 'changeOnlineSettings')
    component.changeWbsTypeOnlineStatus(allWbsTypeDtos[0], false);
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  })

  it('change online settings to wbs', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOn(systemWbsesFacade, 'updateWbsType')
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of([allWbsTypeDtos[0]]));
    let patch = new JsonPatch();
    patch.replace('isOnline', true);
    component.changeOnlineSettings(allWbsTypeDtos[0], true);
    expect(spy).toHaveBeenCalled();
    expect(systemWbsesFacade.updateWbsType).toHaveBeenCalledWith(allWbsTypeDtos[0].id, patch);
  })

  it('change online settings', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let wbsType = new WbsTypeDto();
    wbsType.id = '2';
    wbsType.name = 'test';
    const spy = spyOnProperty(systemWbsesFacade, 'getUpdated$').and.returnValue(of(wbsType));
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
    component.showSnackbar('snackbar', SnackbarEntryActionType.None);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    component.showSnackbar('snackbar', SnackbarEntryActionType.None, SnackbarEntryMessageType.Success);
    expect(component.showSnackbar).toBeTruthy();

    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    // spyOn(systemWbsesFacade, 'deletedWbsType$')
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of(undefined));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('ngOnInit', () => {
    component.loading = true;
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOn(systemWbsesFacade, 'loadAllSystemWbses')
    spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    let item = new DropdownItem('wbs');
    component.ngOnInit();
    expect(systemWbsesFacade.loadAllSystemWbses).toHaveBeenCalled();
    // expect(routerSpy).toHaveBeenCalled();

    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$').and.returnValue(of(allWbsTypeDtos));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should reset to wbs page', () => {
    let entity: WbsTypeEntities = [{ id: '1', name: 'wbs', code: '001', createdBy: 'User1', created: new Date(), isJobCostCategory: false, lastModifiedBy: 'user1', isOnline: true, lastModified: new Date(), order: 1, parentWorkBreakDownTypeId: null, rootWorkBreakDownTypeId: null, wbsHierarchyId: 'wbs1', isDefault: true, wbses: [],
    wbsTypeClient: WbsTypeClients.system, clientId: undefined }];
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'getSelectedWbsTypes$', 'get').and.returnValue(of(entity));
    component.libraryTypes = libraryType;
    component.libraryTypes[0].translationNeeded=true;
    component.libraryTypes[0].elements[0].translationNeeded=true;
    let index = component.libraryTypes.findIndex(x => x.type = 'wbsType')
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

});
