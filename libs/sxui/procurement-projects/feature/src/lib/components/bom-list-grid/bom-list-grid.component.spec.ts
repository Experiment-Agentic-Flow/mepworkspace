import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { provideZoneChangeDetection } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { DialogService } from '@ngneat/dialog';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { BomListGridComponent } from './bom-list-grid.component';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import {
  ContentProcurementSignalrReceiverService,
  SxuiProjectsActions,
  SxuiProjectsFacade,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, of, Subject } from 'rxjs';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { BomLineResponse, BomModel, OrderLineModel, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { Navigation, NavigationExtras, NavigationStart, Router } from '@angular/router';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { DxPopupModule } from 'devextreme-angular';
import { CombineBomsDialogComponent } from '../combine-boms-dialog/combine-boms-dialog';

describe('BomListGridComponent', () => {
  let component: BomListGridComponent;
  let fixture: ComponentFixture<BomListGridComponent>;
  let createBomToolbarItem: MEPToolbarItem;
  let deleteBomToolbarItem: MEPToolbarItem;
  let mockBomLine: BomLineResponse;
  let mockBomLineWithoutOrderLines: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;
  let mockedBom: BomModel;
  let translocoScopeKey: string;
  let mepDialogServiceStub;

  const mockBom1 = {
    id: '1',
    name: 'test BOM',
    description: 'Description of the test BOM',
    applicationName: 'MEP',
    createDate: new Date(),
    createdBy: 'John',
    lastUpdatedDate: new Date(),
    projectId: 'id',
  } as BomModel;

  const mockBoms = {
    itemCount: 1,
    items: [mockBom1] as BomModel[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1,
  } as Paginated<BomModel>;

  beforeEach(async () => {
    translocoScopeKey = 'procurementProjects.projectDetails.bomListGrid';
    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [
        {
          id: 'orderLine-id',
          isDeleted: false,
          orderId: 'order-id',
          quantity: 1,
          status: 'Draft',
        } as OrderLineModel,
      ] as OrderLineModel[],
    } as BomLineResponse;

    mockBomLineWithoutOrderLines = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [],
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 1,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    mockedBom = {
      id: 'abc123',
      projectId: 'project123',
      name: 'Dummy Name',
      description: 'Dummy Description',
      applicationName: 'Dummy App',
      createDate: new Date(),
      createdBy: 'Dummy User',
      lastUpdatedDate: new Date(),
    };

    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'description' }],
      onContentReady: undefined,
    };
    const gridConfigStub = MockService(BomListGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const ordersFacadeStub = MockService(OrdersFacade, {
      ordersBreadcrumbs$: EMPTY,
    });

    const signalRServiceStub = MockService(ContentProcurementSignalrReceiverService, {
      createBomRequest$: EMPTY,
      createBomSuccess$: EMPTY,
      createBomFailed$: EMPTY,
    });

    const sxuiProjectsFacade: SxuiProjectsFacade = <any>{
      selectedProject$: EMPTY,
      selectedProjectId$: EMPTY,
      isDeleteBomSuccess$: of(),
      isDeleteBomFailure$: of(),
      isDeleteBomLinesSuccess$: EMPTY,
      bomImportStarted$: of(),
      boms$: EMPTY,
      bomsAll$: EMPTY,
      loadBoms: () => {},
      deleteBom: () => {},
      loadBomLines: () => {},
      startBomImport: () => {},
      selectedBoms: () => {},
    };

    const dialogServiceStub = <any>{
      open() {},
      closeAll() {},
    };

    mepDialogServiceStub = {
      customDialog: () => ({ afterClosed$: EMPTY }),
    };

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      isCreateBomEnabled$: of(true),
      createOrders: () => {},
      publishItemsForDistributorPricing: () => {},
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      declarations: [
        BomListGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
        MockComponent(CombineBomsDialogComponent),
      ],
      providers: [
        { provide: BomListGridConfig, useFactory: () => gridConfigStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: MepDialogService, useFactory: () => mepDialogServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: ContentProcurementSignalrReceiverService, useFactory: () => signalRServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    createBomToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
      (i) => i.id === 'createNewBom'
    );
    deleteBomToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find((i) => i.id === 'deleteBom');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should add new breadcrumb based on router.url', () => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/bomlist');

      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'addNewBreadcrumb');

      fixture = TestBed.createComponent(BomListGridComponent);

      fixture.detectChanges();

      expect(ordersFacade.addNewBreadcrumb).toHaveBeenCalled();
    });

    it('should set breadcrumbs based on router.url', () => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/myboms');

      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'setOrdersBreadcrumbs');

      fixture = TestBed.createComponent(BomListGridComponent);

      fixture.detectChanges();

      expect(ordersFacade.setOrdersBreadcrumbs).toHaveBeenCalled();
    });
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.boms$ = of(mockBoms);
      sxuiProjectsFacade.selectedProject$ = of(<Project>{ name: 'test-project' });
      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(mockBoms.items);
    });

    [
      { defaultConfiguration: true, unsubscribed: false },
      { defaultConfiguration: false, unsubscribed: true },
    ].forEach((testCase) => {
      it('should unsubscribe when navigating to another page and !defaultConfiguration', fakeAsync(() => {
        const router = TestBed.inject(Router);
        const routerEventsSubject = new Subject<any>();
        spyOnProperty(router, 'events').and.returnValue(routerEventsSubject.asObservable());

        const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
        sxuiProjectsFacade.boms$ = of(mockBoms);
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;
        component.defaultConfiguration = testCase.defaultConfiguration;

        let unsubscribed = false;
        component.unsubscribe$.subscribe(() => {
          if (!unsubscribed) {
            unsubscribed = true;
          }
        });

        fixture.detectChanges();

        const navigationStartEvent = new NavigationStart(1, '/myboms');
        routerEventsSubject.next(navigationStartEvent);

        tick(100);

        expect(unsubscribed).toEqual(testCase.unsubscribed);
      }));
    });

    it('should get count of boms from state', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.boms$ = of(mockBoms);
      sxuiProjectsFacade.selectedProject$ = of(<Project>{ name: 'test-project' });

      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.totalBoms).toEqual(mockBoms.totalItems);
    });

    it('should set count of boms to 0 when no one bom is on state', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.boms$ = of(undefined);
      sxuiProjectsFacade.selectedProject$ = of(<Project>{ name: 'test-project' });

      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.totalBoms).toEqual(0);
    });

    it('should set the grid dataSource on My Boms Page', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const mockBom = {
        id: '1',
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: 'id',
        projectName: 'test project',
      };

      const mockBoms = {
        itemCount: 1,
        items: [mockBom],
        pageNumber: 1,
        pageSize: 1,
        totalItems: 1,
        totalPages: 1,
      };

      sxuiProjectsFacade.boms$ = of(mockBoms);
      (component as any).isMyBomsPage = true;
      (component as any).setupDatasource();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      fixture.detectChanges();
      expect(mepGrid.gridOptions.dataSource).toEqual(mockBoms.items);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['name', 'description'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the "No Data" message when there is no data available', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;

      projectsFacade.boms$ = of(undefined);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('procurementProjects.projectDetails.bomListGrid.noData');
      expect(component.isLoading).toEqual(false);
    });

    it('should handle create new bom click from the toolbar', () => {
      spyOn(component, 'onCreateNewBomClicked');
      createBomToolbarItem.itemClicked({});

      fixture.detectChanges();

      createBomToolbarItem.hideItem$.subscribe((value) => {
        expect(value).toBe(false);
      });

      expect(component.onCreateNewBomClicked).toHaveBeenCalled();
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true },
    ].forEach((testCase) => {
      it('should show/not show the title of grid', () => {
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const gridTitle = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'bomGridTitle'
        );

        expect(gridTitle).toBeTruthy();
        expect(gridTitle.id).toEqual('bomGridTitle');
        expect(gridTitle.location).toEqual('before');
        expect(gridTitle.template).toEqual('labelToolbarItem');
        expect(gridTitle.visible).toEqual(testCase.exepected);
      });
    });

    it('should not show the default load panel', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;

      component.defaultConfiguration = true;
      fixture.detectChanges();

      const loadPanel = fixture.componentInstance.gridOptions.loadPanel;

      expect(loadPanel).toBeTruthy();
      expect(loadPanel.enabled).toEqual(false);
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true },
    ].forEach((testCase) => {
      it('should show/not show count of boms', () => {
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const gridTitle = fixture.componentInstance.gridOptions.toolbarOptions.items.find((i) => i.id === 'count');

        expect(gridTitle).toBeTruthy();
        expect(gridTitle.id).toEqual('count');
        expect(gridTitle.location).toEqual('after');
        expect(gridTitle.template).toEqual('customHtmlAction');
        expect(gridTitle.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true },
    ].forEach((testCase) => {
      it('should show/not show dividerLine', () => {
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const gridTitle = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'dividerLine'
        );

        expect(gridTitle).toBeTruthy();
        expect(gridTitle.id).toEqual('dividerLine');
        expect(gridTitle.location).toEqual('after');
        expect(gridTitle.template).toEqual('customHtmlAction');
        expect(gridTitle.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, exepected: false },
      { defaultConfiguration: false, exepected: true },
    ].forEach((testCase) => {
      it('should dispaly/not display the showAll button', () => {
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const showAll = fixture.componentInstance.gridOptions.toolbarOptions.items.find((i) => i.id === 'showAllBoms');

        expect(showAll).toBeTruthy();
        expect(showAll.id).toEqual('showAllBoms');
        expect(showAll.location).toEqual('after');
        expect(showAll.template).toEqual('linkWithImageAction');
        expect(showAll.imageSrc).toEqual('assets/icons/show-all.svg');
        expect(showAll.url).toEqual('/bomlist');
        expect(showAll.visible).toEqual(testCase.exepected);
      });
    });

    [
      { defaultConfiguration: true, isMyBomsPage: false, exepected: true },
      { defaultConfiguration: false, isMyBomsPage: true, exepected: false },
    ].forEach((testCase) => {
      it('should show/not show moreActionsMenu', () => {
        const fixture = TestBed.createComponent(BomListGridComponent);
        const component = fixture.componentInstance;

        component.defaultConfiguration = testCase.defaultConfiguration;
        fixture.detectChanges();

        const gridTitle = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'moreActionsMenu'
        );

        expect(gridTitle).toBeTruthy();
        expect(gridTitle.id).toEqual('moreActionsMenu');
        expect(gridTitle.template).toEqual('customHtmlAction');
        expect(gridTitle.visible).toEqual(testCase.exepected);
      });
    });

    it('should set the previous route when the show all is clicked', () => {
      const showAllBtn = fixture.componentInstance.gridOptions.toolbarOptions.items.find((i) => i.id === 'showAllBoms');
      const router = TestBed.inject(Router);

      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/bom/1',
        },
      });

      showAllBtn.itemClicked({});

      let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

      expect(previousRoute.route).toEqual('/bom/1');
    });
  });

  it('should call closeAll on ngOnDestroy so all open dialogs are closed when paging changes', () => {
    const dialogService = TestBed.inject(DialogService);

    const dialogSpy = spyOn(dialogService, 'closeAll');

    component.ngOnDestroy();

    expect(dialogSpy).toHaveBeenCalled();
  });

  describe('onSelectionChanged', () => {
    it('should set selectedBom variable when a bom was selected from grid', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [mockBom1] } as any);

      expect(component.selectedBom).toEqual(mockBom1);
    });
  });

  describe('selectedProjectId$ subscription', () => {
    it('should set selectedProjectId on selectedProjectId$ trigger', () => {
      const projId = 'id';
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.selectedProjectId$ = of(projId);

      component.ngOnInit();

      expect(component.selectedProjectId).toEqual(projId);
    });
  });

  describe('isDeleteBomSuccess$ subscription', () => {
    it('should show success message when bom was successfully deleted', fakeAsync(() => {
      let isDeleteBomSuccessSubject: Subject<any> = new Subject<any>();
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      component.mepGrid.dxGrid = {
        instance: {
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['selectedRowKey']),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(0),
          deleteRow: jasmine.createSpy('deleteRow'),
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      } as any;

      projectsFacade.isDeleteBomSuccess$ = isDeleteBomSuccessSubject.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      component.ngOnInit();
      isDeleteBomSuccessSubject.next(SxuiProjectsActions.deleteBomSuccess);
      tick();
      expect(toastService.success).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBOMSuccessMessage`);
    }));
  });

  describe('isDeleteBomFailure$ subscription', () => {
    it('should show error toaster', fakeAsync(() => {
      let isDeleteBomFailureSubject: Subject<any> = new Subject<any>();
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      projectsFacade.isDeleteBomFailure$ = isDeleteBomFailureSubject.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.ngOnInit();
      isDeleteBomFailureSubject.next(SxuiProjectsActions.deleteBomFailure);
      tick();
      expect(toastService.error).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBOMFailed`);
    }));
  });

  describe('bomImportStarted$ subscription', () => {
    let signalR: ContentProcurementSignalrReceiverService;
    let translocoService: TranslocoService;
    let toastService: MepToastService;
    let projectsFacade: SxuiProjectsFacade;
    let bomImportStartedSubject = new Subject<boolean>();

    beforeEach(() => {
      signalR = TestBed.inject(ContentProcurementSignalrReceiverService);
      translocoService = TestBed.inject(TranslocoService);
      toastService = TestBed.inject(MepToastService);
      projectsFacade = TestBed.inject(SxuiProjectsFacade);

      signalR.createBomSuccessSubject = new Subject<string>();
      signalR.createBomProgressUpdatedSubject = new Subject<number>();
      signalR.createBomFailedSubject = new Subject<string>();

      projectsFacade.bomImportStarted$ = bomImportStartedSubject.asObservable();
      signalR.createBomSuccess$ = signalR.createBomSuccessSubject.asObservable();
      signalR.createBomProgressUpdated$ = signalR.createBomProgressUpdatedSubject.asObservable();
      signalR.createBomFailed$ = signalR.createBomFailedSubject.asObservable();

      signalR.createBomRequest = new Subject<string>();
    });

    it('should create BOM with toast message after success signalR', () => {
      const bomId = '7f882a5c-dc14-4248-b85d-059a9dec1b7c';
      spyOn(translocoService, 'translate').and.returnValue(<any>'BOM created.');
      spyOn(toastService, 'success');
      spyOn(projectsFacade, 'startBomImport');

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate').and.returnValue(Promise.resolve(true) as any);

      component.ngOnInit();
      fixture.detectChanges();

      bomImportStartedSubject.next(true);
      signalR.createBomSuccessSubject.next(bomId);

      expect(router.navigate).toHaveBeenCalledWith([`/bom/${bomId}`]);
      expect(component.isBomImportLoading).toBe(false);
      expect(toastService.success).toHaveBeenCalledWith('BOM created.');
      expect(projectsFacade.startBomImport).toHaveBeenCalledOnceWith(false);
    });

    it('should show spinner with percentage when BOM import is in progress', () => {
      spyOn(translocoService, 'translate').and.returnValue(<any>'Preparing BOM table...   10%');
      spyOn(projectsFacade, 'startBomImport');

      component.ngOnInit();
      fixture.detectChanges();

      bomImportStartedSubject.next(true);
      signalR.createBomProgressUpdatedSubject.next(10);

      expect(component.isBomImportLoading).toBe(true);
      expect(component.spinnerText).toBe('Preparing BOM table...   10%');
      expect(projectsFacade.startBomImport).toHaveBeenCalledOnceWith(false);
    });

    it('should display error toast message after failed signalR message', () => {
      spyOn(translocoService, 'translate').and.returnValue(<any>'Error processing BOM file.');
      spyOn(toastService, 'error');
      spyOn(projectsFacade, 'startBomImport');

      component.ngOnInit();
      fixture.detectChanges();

      bomImportStartedSubject.next(true);
      signalR.createBomFailedSubject.next('reason');

      expect(component.isBomImportLoading).toBe(false);
      expect(toastService.error).toHaveBeenCalledWith('Error processing BOM file.');
      expect(projectsFacade.startBomImport).toHaveBeenCalledOnceWith(false);
    });
  });

  describe('deleteBomToolbarItem', () => {
    it('should handle delete bom click from the toolbar', () => {
      spyOn(component, 'checkBomAssociationWithOrders');
      deleteBomToolbarItem.itemClicked({});

      fixture.detectChanges();

      expect(component.checkBomAssociationWithOrders).toHaveBeenCalled();
    });

    it('should disable delete BOM button if no row selected from the grid', () => {
      let emit: boolean;
      deleteBomToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(emit).toEqual(true);
    });

    it('should disable delete BOM button if are 2 or more rows selected from the grid', () => {
      let emit: boolean;
      deleteBomToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { id: 1, componentId: 'componentId-1' },
          { id: 2, componentId: 'componentId-2' },
        ],
      } as any);

      expect(emit).toEqual(true);
    });

    it('should not disable delete BOM button if there is a row selected in the grid', () => {
      let emit: boolean;
      deleteBomToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, componentId: 'componentId' }],
      } as any);

      expect(emit).toEqual(false);
    });

    it('should show a tooltip when no one bom was selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      deleteBomToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [] } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBomSelectRow`);
    });

    it('should show a tooltip when only one bom was selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      deleteBomToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, componentId: 'componentId-1' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBomTooltipText`);
    });

    it('should show a tooltip when 2 or more boms was selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      deleteBomToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { id: 1, componentId: 'componentId-1' },
          { id: 2, componentId: 'componentId-2' },
        ],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBomSelectOnlyOne`);
    });
  });

  describe('closePopup', () => {
    it('should set display dialog to false when called', () => {
      component.displayDeleteDialog = true;

      component.closePopUp();

      expect(component.displayDeleteDialog).toBeFalsy();
      expect(component.deleteBomDialogProperties).toEqual({});
    });
  });

  describe('onSubmit()', () => {
    let projectsFacade;
    let deleteBomSpy;
    let navigateBomSpy;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SxuiProjectsFacade);

      fixture = TestBed.createComponent(BomListGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = mockedBom;

      fixture.detectChanges();
    });

    it('should delete bom and close popup if delete bom is allowed', () => {
      deleteBomSpy = spyOn(projectsFacade, 'deleteBom').and.returnValue(of(true));
      component.deleteBomDialogProperties = { isBomDeleteAllowed: true };

      component.onSubmit();

      expect(component.isLoading).toBeTruthy();
      expect(deleteBomSpy).toHaveBeenCalledWith(mockedBom.id);
    });

    it('should navigate to bom if delete bom is not allowed', () => {
      deleteBomSpy = spyOn(projectsFacade, 'deleteBom');
      navigateBomSpy = spyOn<any>(component, 'navigateToBOM');
      component.deleteBomDialogProperties = { isBomDeleteAllowed: false };

      component.onSubmit();

      expect(navigateBomSpy).toHaveBeenCalledWith(mockedBom.id);
      expect(deleteBomSpy).not.toHaveBeenCalled();
    });
  });

  describe('checkBomAssociationWithOrders', () => {
    let projectsFacade;
    let deleteBomButton;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SxuiProjectsFacade);

      fixture = TestBed.createComponent(BomListGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = mockedBom;

      fixture.detectChanges();
      deleteBomButton = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'deleteBom'
      );
    });

    it('should handle delete bom click  and trigger checkBomAssociationWithOrders method', fakeAsync(() => {
      projectsFacade.bomLines$ = of(mockBomLines);

      const checkSpy = spyOn(component, 'checkBomAssociationWithOrders');

      deleteBomButton.itemClicked({});
      tick(100);

      expect(checkSpy).toHaveBeenCalled();
    }));

    [
      OrderStatusEnum.Ordered,
      OrderStatusEnum.Submitted,
      OrderStatusEnum.ChangesPending,
      OrderStatusEnum.Resubmitted,
    ].forEach((testCase) => {
      it(`it should display cannot delete bom dialog if bom have orderlines with status ${testCase}`, fakeAsync(() => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue(<any>'Cannot delete BOM');
        projectsFacade.bomLines$ = of(mockBomLines);
        mockBomLine.orderLines[0].status = testCase;
        spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([mockBomLine]));

        component.checkBomAssociationWithOrders();
        tick();

        expect(component.loadAllBomLines).toHaveBeenCalledWith(mockedBom.id);
        expect(component.displayDeleteDialog).toBeTruthy();
        expect(component.deleteBomDialogProperties.isBomDeleteAllowed).toBeFalsy();
        expect(component.deleteBomDialogProperties.title).toEqual('Cannot delete BOM');
        expect(component.deleteBomDialogProperties.isMainButtonRed).toBeFalsy();
      }));
    });

    [OrderStatusEnum.Draft, OrderStatusEnum.Declined].forEach((testCase) => {
      it(`should display bom & linked dialog if bom has orderlines with status ${testCase}`, fakeAsync(() => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue(<any>'Delete BOM');
        projectsFacade.bomLines$ = of(mockBomLines);
        mockBomLine.orderLines[0].status = testCase;
        spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([mockBomLine]));

        component.checkBomAssociationWithOrders();
        tick();

        expect(component.loadAllBomLines).toHaveBeenCalledWith(mockedBom.id);
        expect(component.displayDeleteDialog).toBeTruthy();
        expect(component.deleteBomDialogProperties.isBomDeleteAllowed).toBeTruthy();
        expect(component.deleteBomDialogProperties.title).toEqual('Delete BOM');
        expect(component.deleteBomDialogProperties.isMainButtonRed).toBeTruthy();
      }));
    });

    it('should handle delete bom click  and display delete dialog', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(<any>'Delete BOM');
      projectsFacade.bomLines$ = of(mockBomLineWithoutOrderLines);
      spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([mockBomLineWithoutOrderLines]));

      component.checkBomAssociationWithOrders();
      tick();

      expect(component.displayDeleteDialog).toBeTruthy();
      expect(component.deleteBomDialogProperties.isBomDeleteAllowed).toBeTruthy();
      expect(component.deleteBomDialogProperties.title).toEqual('Delete BOM');
      expect(component.deleteBomDialogProperties.isMainButtonRed).toBeTruthy();
    }));

    it('should call loadBomLinesByBomId on loadAllBomLines call only ones', fakeAsync(() => {
      projectsFacade.bomLines$ = of(mockBomLineWithoutOrderLines);
      spyOn(component, 'loadBomLinesByBomId').and.returnValue(
        Promise.resolve({ totalPages: 1, bomLines: [mockBomLineWithoutOrderLines] })
      );

      component.loadAllBomLines(component.selectedBom.id);
      tick(100);

      expect(component.isLoading).toBeTruthy();
      expect(component.loadBomLinesByBomId).toHaveBeenCalledWith(component.selectedBom.id);
    }));

    it('should call loadAllBomLines and loadBomLinesByBomId call multiple times based on totalPages value', fakeAsync(() => {
      projectsFacade.bomLines$ = of(mockBomLineWithoutOrderLines);
      spyOn(component, 'loadBomLinesByBomId').and.returnValue(
        Promise.resolve({ totalPages: 2, bomLines: [mockBomLineWithoutOrderLines] })
      );

      component.loadAllBomLines(component.selectedBom.id);
      tick(100);

      expect(component.isLoading).toBeTruthy();
      expect(component.loadBomLinesByBomId).toHaveBeenCalledTimes(2);
    }));

    it('should call loadAllBomLines and empty array', fakeAsync(() => {
      projectsFacade.bomLines$ = of(null);
      const loadBomLinesSpy = spyOn(projectsFacade, 'loadBomLines');

      spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([]));
      spyOn(component, 'checkBomAssociationWithOrders');

      component.loadBomLinesByBomId(component.selectedBom.id);
      tick();

      expect(loadBomLinesSpy).toHaveBeenCalled();
    }));

    it('should call  call loadBomLines on loadBomById and return empty array', fakeAsync(() => {
      projectsFacade.bomLines$ = of([]);
      const loadBomLinesSpy = spyOn(projectsFacade, 'loadBomLines');

      spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([]));
      spyOn(component, 'checkBomAssociationWithOrders');

      component.loadBomLinesByBomId(component.selectedBom.id);
      tick();

      expect(loadBomLinesSpy).toHaveBeenCalled();
    }));

    it('should call loadBomLines and return BomLines with orderLines', fakeAsync(() => {
      const loadBomLinesSpy = spyOn(projectsFacade, 'loadBomLines');

      projectsFacade.bomLines$ = of({ items: [mockBomLineWithoutOrderLines], totalPages: 1 });
      spyOn(component, 'loadAllBomLines').and.returnValue(Promise.resolve([mockBomLineWithoutOrderLines]));
      spyOn(component, 'checkBomAssociationWithOrders');

      component.loadBomLinesByBomId(component.selectedBom.id);
      tick();

      expect(loadBomLinesSpy).toHaveBeenCalled();
    }));
  });

  describe('Combine Boms button', () => {
    it('should set displayCombineBomsDialog to true when button was clicked and are selected more then 2 items', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const selectBomsSpy = spyOn(projectsFacade, 'selectedBoms');
      const component = fixture.componentInstance;

      fixture.detectChanges();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [mockBom1, mockBom1],
      } as any);
      component.combineBtnClick();

      expect(component.displayCombineBomsDialog).toEqual(true);
      expect(selectBomsSpy).toHaveBeenCalledWith([mockBom1, mockBom1]);
    });

    it('should display a warning toast message when only one bom was selected', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(MepToastService);

      spyOn(translocoService, 'translate').and.returnValue(<any>'Please select more then 2 BOMs');
      spyOn(toastService, 'warning');

      fixture.detectChanges();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [mockBom1] } as any);
      component.combineBtnClick();

      expect(component.displayCombineBomsDialog).toEqual(false);
      expect(toastService.warning).toHaveBeenCalledWith('Please select more then 2 BOMs');
    });

    it('should display a warning toast message when were selected more then 25 BOMs', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(MepToastService);
      const boms: BomModel[] = [];

      spyOn(translocoService, 'translate').and.returnValue(<any>'You can combine maximum 25 BOMs');
      spyOn(toastService, 'warning');

      fixture.detectChanges();

      for (let index = 0; index < 50; index++) {
        boms.push(mockBom1);
      }
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: boms } as any);
      component.combineBtnClick();

      expect(component.displayCombineBomsDialog).toEqual(false);
      expect(toastService.warning).toHaveBeenCalledWith('You can combine maximum 25 BOMs');
    });

    it('should set displayCombineBomsDialog to false when dialog was closed', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.onCloseCombineBomsDialogPopup();

      expect(component.displayCombineBomsDialog).toEqual(false);
    });
  });

  describe('onCombineCompleted', () => {
    it('should redirect user to the combined bom and deselect all items', () => {
      const fixture = TestBed.createComponent(BomListGridComponent);
      const component = fixture.componentInstance;
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      fixture.detectChanges();

      component.mepGrid.dxGrid = {
        instance: {
          deselectAll: jasmine.createSpy('deselectAll'),
        },
      } as any;

      component.onCombineCompleted('bomId');

      expect(routerSpy).toHaveBeenCalledWith(['/bom/bomId']);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });
});
