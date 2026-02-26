import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { MEPGridComponent, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BomItemGridComponent } from './bom-item-grid.component';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { IdentifierSource } from '@hcworkspace/shared/content/distributor/pricing/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  BomService,
  SxuiProjectsActions,
  SxuiProjectsFacade
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { BomGridColumnDefinition } from './configuration/bom-item-grid-column-definition';
import { PricingStatusComponent, PricingStatusService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { BomItemGridConfig } from './configuration/bom-item-grid.config';
import {
  BomItemDeleteModalEnum,
  BomLineResponse,
  BomModel,
  CrossReference,
  OrderLineModel,
  Paginated,
  Pricing,
  Product,
  RefreshItemPricesRequest,
  RefreshItemPriceView,
  Supplier,
  WorkBreakDown
} from '@hcworkspace/sxui/procurement-projects/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BomOrderCalculationService } from '../../services/bom-order-calculation.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { PhaseTypeEnum, Pricing as OrderPricing } from '@hcworkspace/sxui/orders/model';
import { EditBomLineDialogComponent } from '../edit-bom-line-dialog/edit-bom-line-dialog.component';
import { GENERAL_CONSTANTS } from '../../assets/constants/create-bom-constants';
import { AssignProjectPopupComponent } from '../assign-project-dialog/assign-project-popup.component';
import { DxTooltipModule } from 'devextreme-angular';
import { CopyItemsDialogComponent } from '../copy-items-dialog/copy-items-dialog.component';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('BomGridComponent', () => {
  let actions$: Subject<any>;
  let component: BomItemGridComponent;
  let fixture: ComponentFixture<BomItemGridComponent>;
  let dialogServiceStub: MepDialogService;
  let orderMock: any;
  let mockBomLine: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;
  let paramsSubject: BehaviorSubject<any>;

  beforeEach(waitForAsync(() => {
    orderMock = {
      id: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      description: 'description-1',
      manufacturerName: 'manufacturer-name-1',
      requiredQuantity: 10,
      size: 'size-1',
      supplierId: 'supplier-id-1',
      supplierName: 'supplier-name-1',
      sourcePrice: 100,
      unitPrice: 10,
      priceQuantity: 1,
    };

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
        } as OrderLineModel,
      ] as OrderLineModel[],
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'CatalogNumber',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
      supplier: {
        id: 'supplier-id',
        name: 'supplier-name',
        accountNumber: 'account-number',
      } as Supplier,
      workBreakdown: {
        phase: 'phase',
        costCode: 'costCode',
      } as WorkBreakDown,
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    actions$ = new Subject();
    const mockGridOptions = () => {
      return {
        editing: {},
        grouping: {},
        scrolling: {},
        summary: {},
        columns: [<any>{}],
        toolbarOptions: <MEPToolbarOptions>{},
      };
    };
    const routerStub = MockService(Router);
    const gridConfigFactoryStub = MockService(BomItemGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    paramsSubject = new BehaviorSubject<any>({});

    const activatedRouteStub = {
      params: paramsSubject.asObservable()
    };

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      createOrders: () => { },
      publishItemsForDistributorPricing: () => { },
      createHubConnection: () => { },
      stopExistingHubConnection: () => { }
    });

    dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedBom$: EMPTY,
      selectedProject$: EMPTY,
      selectedBomLines$: EMPTY,
      bomLines$: EMPTY,
      isLoadBomLinesBatchSuccess$: EMPTY,
      isLoadBomLinesBatchFailure$: EMPTY,
      isLoadBomLinesSuccess$: EMPTY,
      isLoadBomLinesFailure$: EMPTY,
      isUpdatedBomLineSuccess$: EMPTY,
      isUpdatedBomLineFailure$: EMPTY,
      isDeleteBomLinesSuccess$: EMPTY,
      isDeleteBomLinesFailure$: EMPTY,
      isRefreshPricesSuccess$: EMPTY,
      isRefreshPricesFailure$: EMPTY
    });

    const ordersFacadeStub = MockService(OrdersFacade, {
      ordersBreadcrumbs$: EMPTY,
    });

    const bomServiceStub = {
      getDataSourceConfiguration: () => { },
    } as any;

    const bomGridColumnDefinitionStub = MockService(BomGridColumnDefinition, {
      componentId: {
        dataField: 'componentId',
        groupIndex: 99,
      },
      requiredQuantity: {
        dataField: 'requiredQuantity',
      },
      orderedQuantity: {
        dataField: 'orderedQuantity',
      },
      outstandingQuantity: {
        dataField: 'outstandingQuantity',
      },
    });

    const bomOrderCalculationServiceStub = MockService(BomOrderCalculationService, {
      calculateOutstandingQuantity() {
        return 0;
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        DxTooltipModule
      ],
      declarations: [
        BomItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
        MockComponent(PricingStatusComponent),
        MockComponent(EditBomLineDialogComponent),
        MockComponent(CopyItemsDialogComponent),
        MockComponent(AssignProjectPopupComponent)
      ],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: BomService, useFactory: () => bomServiceStub },
        { provide: BomGridColumnDefinition, useFactory: () => bomGridColumnDefinitionStub },
        { provide: BomItemGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: BomOrderCalculationService, useFactory: () => bomOrderCalculationServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: PricingStatusService, useFactory: () => MockService(PricingStatusService) },
        provideMockActions(() => actions$),
        provideTranslocoLocale(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BomItemGridComponent);
    component = fixture.componentInstance;
    component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
    paramsSubject.next({ 'bomId': '1' });
    fixture.detectChanges();
  });

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translateObject = jasmine
      .createSpy('translateObject')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set 100% width', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set scrolling options', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    });

    it('should allow selection on multiple rows', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
      expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
      expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
    });

    it('should have the spinner disabled initially', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });

    it('should enable column picker', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.showColumnPicker).toBeTruthy();
    });

    it('should enable column grouping', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.showColumnGrouping).toBeTruthy();
    });

    it('should enable filter row', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.filterRow.visible).toBeTruthy();
    });

    describe('groupItems', () => {
      it('should set configuration for "requiredQuantity", "orderedQuantity" and "outstandingQuantity" columns', () => {
        const fixture = TestBed.createComponent(BomItemGridComponent);
        const component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
        fixture.detectChanges();

        expect(component.gridOptions.summary.groupItems[0]).toEqual(
          jasmine.objectContaining({
            column: 'requiredQuantity',
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
        expect(component.gridOptions.summary.groupItems[1]).toEqual(
          jasmine.objectContaining({
            column: 'orderedQuantity',
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
        expect(component.gridOptions.summary.groupItems[2]).toEqual(
          jasmine.objectContaining({
            column: 'outstandingQuantity',
            summaryType: 'sum',
            showInGroupFooter: false,
            alignByColumn: true,
          })
        );
      });

      it('should customize text for "requiredQuantity", "orderedQuantity" and "outstandingQuantity', () => {
        const fixture = TestBed.createComponent(BomItemGridComponent);
        const component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
        fixture.detectChanges();

        const requiredQuantityResult = component.gridOptions.summary.groupItems[0].customizeText({ value: 2 });
        const orderedQuantityResult = component.gridOptions.summary.groupItems[1].customizeText({ value: 2 });
        const outstandingQuantityResult = component.gridOptions.summary.groupItems[2].customizeText({ value: 2 });

        expect([requiredQuantityResult, orderedQuantityResult, outstandingQuantityResult]).toEqual([
          '2.00',
          '2.00',
          '2.00',
        ]);
      });
    });
  });

  describe('CopyBtnClick', () => {
    it('should set displayCopyDialog to true and call selectedBomLines', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const selectedBomLinesSpy = spyOn(projectsFacade, 'selectedBomLines');

      component.selectedRows$.next([{ id: 1, supplierName: 'supplier-name-1' }]);
      component.copyBtnClick();

      expect(component.displayCopyDialog).toEqual(true);
      expect(selectedBomLinesSpy).toHaveBeenCalled();
    });
  });

  describe('OnCloseCopyDialogPopup', () => {
    it('should set displayCopyDialog to false', () => {
      component.onCloseCopyDialogPopup(false);

      expect(component.displayCopyDialog).toEqual(false);
    });

    it('should set displayCopyDialog to false and deselectAll items', () => {
      component.mepGrid.dxGrid = {
        instance: {
          deselectAll: jasmine.createSpy('deselectAll'),
        },
      } as any;

      component.onCloseCopyDialogPopup(true);

      expect(component.displayCopyDialog).toEqual(false);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('Delete item(s) from the BOM', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let deleteBomLine: MEPToolbarItem;
    let isLoadBomLinesSuccessSubject: Subject<any>;
    const deleteBomLinesButton = 'procurementProjects.projectDetails.bomGrid.deleteBomLinesButton';

    beforeEach(() => {
      isLoadBomLinesSuccessSubject = new Subject();

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'loadBomLines');
      projectsFacade.selectedBom$ = of(<BomModel>{ id: '123', name: 'bom-name-1' });
      projectsFacade.isLoadBomLinesSuccess$ = isLoadBomLinesSuccessSubject.asObservable();

      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();
      deleteBomLine = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-delete-item'
      );
    });

    it('should disable delete BOM item button if no row selected from the grid', () => {
      let emit: boolean;
      deleteBomLine.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);
      expect(emit).toEqual(true);
    });

    it('should not disable delete BOM item button if there is a row selected in the grid', () => {
      let emit: boolean;
      deleteBomLine.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1, componentId: 'componentId' }] } as any);

      expect(emit).toEqual(false);
    });

    it('should show disabled tooltip text of delete BOM item button if no row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      deleteBomLine.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        `${deleteBomLinesButton}.tooltipForNoItemSelected`
      );
    });

    it('should show enabled tooltip text of delete BOM item button if there is a row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      deleteBomLine.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1, componentId: 'componentId' }] } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        `${deleteBomLinesButton}.text`
      );
    });
  });

  describe('should show Cannot delete modal if there are selected Items associated with a quote or order', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let deleteBomLine: MEPToolbarItem;
    let translocoService;
    const deleteBomLinesDialog = 'procurementProjects.projectDetails.bomGrid.deleteBomLinesDialog';

    beforeEach(() => {
      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();
      deleteBomLine = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-delete-item'
      );

      translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      spyOn((component as any), 'displayDialog');
    });

    it(`should show Cannot delete modal (when only items associated with quote or order are selected) - ${BomItemDeleteModalEnum.Forbidden}`, () => {
      (component as any).canDeleteBomLines = BomItemDeleteModalEnum.Forbidden;

      const title = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Forbidden}.title`;
      const message = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Forbidden}.message`;
      const secondaryButtonText = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Forbidden}.close`;

      deleteBomLine.itemClicked({});

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Forbidden);
      expect(translocoService.translate).toHaveBeenCalledWith(title);
      expect(translocoService.translate).toHaveBeenCalledWith(message);
      expect(translocoService.translate).toHaveBeenCalledWith(secondaryButtonText);
    });

    it(`should show Cannot delete waring modal (when a mix of items associated with quotes / orders and items with no quote or order are selected) - ${BomItemDeleteModalEnum.Restricted}`, () => {
      (component as any).canDeleteBomLines = BomItemDeleteModalEnum.Restricted;

      const title = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Restricted}.title`;
      const message = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Restricted}.message`;
      const primaryButtonText = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Restricted}.continue`;

      deleteBomLine.itemClicked({});

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Restricted);
      expect(translocoService.translate).toHaveBeenCalledWith(title);
      expect(translocoService.translate).toHaveBeenCalledWith(message);
      expect(translocoService.translate).toHaveBeenCalledWith(primaryButtonText);
    });

    it(`should show Delete confirmation modal (when items selected can all be deleted) - ${BomItemDeleteModalEnum.Allowed}`, () => {
      const allowedItems = [
        {
          id: 'bom-line-id-1',
          orders: []
        },
        {
          id: 'bom-line-id-2',
          orders: []
        },
      ];
      (component as any).canDeleteBomLines = BomItemDeleteModalEnum.Allowed;
      fixture.componentInstance.selectedRows$.next(allowedItems);

      const title = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Allowed}.title`;
      const message = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Allowed}.message`;
      const primaryButtonText = `${deleteBomLinesDialog}${BomItemDeleteModalEnum.Allowed}.delete`;

      deleteBomLine.itemClicked({});

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Allowed);
      expect(translocoService.translate).toHaveBeenCalledWith(title);
      expect(translocoService.translate).toHaveBeenCalledWith(message);
      expect(translocoService.translate).toHaveBeenCalledWith(primaryButtonText);
    });
  });

  describe('On delete BOM lines modal window closed', () => {
    let projectsFacade;
    let deleteBomLine: MEPToolbarItem;
    const forbiddenItems = [
      {
        id: 'bom-line-id-1',
        orders: [
          {
            "bomLineId": "bom-line-id-1",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-1",
            "quantity": 0,
            "phaseType": "Order"
          },
          {
            "bomLineId": "bom-line-id-1",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-2",
            "quantity": 0,
            "phaseType": "Quote"
          }
        ]
      },
      {
        id: 'bom-line-id-2',
        orders: [
          {
            "bomLineId": "bom-line-id-2",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-2",
            "quantity": 0,
            "phaseType": "Order"
          }
        ]
      },
      {
        id: 'bom-line-id-3',
        orders: [
          {
            "bomLineId": "bom-line-id-3",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-3",
            "quantity": 0,
            "phaseType": "Order"
          }
        ]
      },
    ];
    const restrictedItems = [
      {
        id: 'bom-line-id-1',
        orders: [
          {
            "bomLineId": "bom-line-id-1",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-1",
            "quantity": 0,
            "phaseType": "Order"
          },
          {
            "bomLineId": "bom-line-id-1",
            "id": null,
            "isDeleted": false,
            "orderId": "order-id-2",
            "quantity": 0,
            "phaseType": "Quote"
          }
        ]
      },
      {
        id: 'bom-line-id-2',
        orders: []
      },
    ];
    const allowedItems = [
      {
        id: 'bom-line-id-1',
        orders: []
      },
      {
        id: 'bom-line-id-2',
        orders: []
      },
    ];

    beforeEach(() => {
      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'deleteBomLines');

      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      (component as any).canDeleteBomLines = BomItemDeleteModalEnum.Allowed;

      fixture.detectChanges();
      deleteBomLine = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-delete-item'
      );
    });

    it('should not delete any items (when only items associated with quote or order are selected)', fakeAsync(() => {
      spyOn((component as any), 'deleteBomLines');
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      fixture.componentInstance.selectedRows$.next(forbiddenItems);
      fixture.detectChanges();

      deleteBomLine.itemClicked({});

      tick(100);
      fixture.detectChanges();
      expect((component as any).deleteBomLines).not.toHaveBeenCalled();
    }));

    it('should delete only items with no quote or order associated (when a mix of items are selected)', fakeAsync(() => {
      spyOn((component as any), 'deleteBomLines');
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      fixture.componentInstance.selectedRows$.next(restrictedItems);
      fixture.detectChanges();

      deleteBomLine.itemClicked({});

      tick(100);
      fixture.detectChanges();
      expect((component as any).deleteBomLines).toHaveBeenCalledOnceWith(['bom-line-id-2']);
    }));

    it('should delete specified items (when items selected can all be deleted)', fakeAsync(() => {
      spyOn((component as any), 'deleteBomLines');
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      fixture.componentInstance.selectedRows$.next(allowedItems);
      fixture.detectChanges();

      deleteBomLine.itemClicked({});

      tick(100);
      fixture.detectChanges();
      expect((component as any).deleteBomLines).toHaveBeenCalled();
      expect((component as any).deleteBomLines).toHaveBeenCalledOnceWith(['bom-line-id-1', 'bom-line-id-2']);
    }));

    it('should set canDeleteBomLines property (when only items associated with quote or order are selected)', fakeAsync(() => {
      fixture.componentInstance.selectedRows$.next(forbiddenItems);
      (component as any).setCanDeleteBomLines();

      tick(100);
      fixture.detectChanges();

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Forbidden);
    }));

    it('should set canDeleteBomLines property (when a mix of items are selected)', fakeAsync(() => {
      fixture.componentInstance.selectedRows$.next(restrictedItems);
      (component as any).setCanDeleteBomLines();

      tick(100);
      fixture.detectChanges();

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Restricted);
    }));

    it('should set canDeleteBomLines property (when items selected can all be deleted)', fakeAsync(() => {
      fixture.componentInstance.selectedRows$.next(allowedItems);
      (component as any).setCanDeleteBomLines();

      tick(100);
      fixture.detectChanges();

      expect((component as any).canDeleteBomLines).toBe(BomItemDeleteModalEnum.Allowed);
    }));

    it('should handle delete bom lines subscriptions', fakeAsync(() => {
      spyOn((component as any), "loadAllBomLines").and.returnValue(Promise.resolve([]));
      spyOn((component as any), 'displaySuccessMessage');
      spyOn((component as any), 'displayErrorMessage');

      const bomLineIds = ['bom-line-id-1', 'bom-line-id-2'];

      projectsFacade.isDeleteBomLinesSuccess$ = of(bomLineIds);
      projectsFacade.bomLines$ = of(mockBomLines);

      (component as any).deleteBomLines(bomLineIds);

      fixture.detectChanges();
      tick();

      expect(projectsFacade.deleteBomLines).toHaveBeenCalledWith({Ids: bomLineIds});
      expect((component as any).loadAllBomLines).toHaveBeenCalled();
      expect((component as any).displaySuccessMessage).toHaveBeenCalled();
      expect((component as any).displayErrorMessage).not.toHaveBeenCalled();
    }));
  });

  describe('Delete BOM', () => {
    let projectsFacade;
    let toastService: ToastService;
    let translocoService: TranslocoService;
    let isDeleteBomSuccess: Subject<any>;
    let isDeleteBomFailure: Subject<any>;
    const bomLineIds = ['bom-line-id-1', 'bom-line-id-2'];

    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);

      isDeleteBomSuccess = new Subject();
      isDeleteBomFailure = new Subject();

      toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      spyOn(toastService, 'error');

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'deleteBom');

      projectsFacade.isDeleteBomSuccess$ = isDeleteBomSuccess.asObservable();
      projectsFacade.isDeleteBomFailure$ = isDeleteBomFailure.asObservable();
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ id: 'project-id-1', name: 'project-name-1' });
      projectsFacade.isDeleteBomLinesSuccess$ = of(bomLineIds);
      projectsFacade.bomLines$ = of({
        ...mockBomLines,
        items: []
      });

      component['deleteBom']('1');
    });

    it('should call displaySuccessMessage', fakeAsync(() => {
      spyOn((component as any), "loadAllBomLines").and.returnValue(Promise.resolve([]));
      spyOn((component as any), 'displaySuccessMessage');
      spyOn((component as any), 'displayErrorMessage');
      spyOn(projectsFacade, 'deleteBomLines');

      (component as any).deleteBomLines(bomLineIds);

      fixture.detectChanges();
      tick();

      expect(projectsFacade.deleteBomLines).toHaveBeenCalledWith({Ids: bomLineIds});
      expect((component as any).loadAllBomLines).toHaveBeenCalled();
      expect((component as any).displaySuccessMessage).toHaveBeenCalled();
      expect((component as any).displayErrorMessage).not.toHaveBeenCalled();
    }));

    it('should display delete BOM dialog', () => {
      const deleteBomLine = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-delete-item'
      );
      spyOn((component as any), 'mapResponse');
      spyOn((component as any), 'displaySuccessMessage');
      spyOn((component as any), 'displayErrorMessage');
      spyOn((component as any), 'deleteBom');
      spyOn((component as any), 'displayDeleteBomDialog');
      spyOn(projectsFacade, 'deleteBomLines');

      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });

      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      (component as any).canDeleteBomLines = BomItemDeleteModalEnum.Allowed;
      deleteBomLine.itemClicked({});

      fixture.detectChanges();
      expect((component as any).displayDeleteBomDialog).toHaveBeenCalled();
    });

    it('should update breadcrumbs after success delete BOM and delete BOM lines', () => {
      spyOn((component as any), 'setBreadcrumbsAfterBomDelete');

      isDeleteBomSuccess.next(true);

      expect(component.setBreadcrumbsAfterBomDelete).toHaveBeenCalled();
    });

    it('should delete BOM and delete BOM lines', () => {
      spyOn((component as any), 'deleteBomLines');
      spyOn((component as any), 'deleteBom');
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      const allowedItems = [
        {
          id: 'bom-line-id-1',
          orders: []
        },
        {
          id: 'bom-line-id-2',
          orders: []
        },
      ];
      fixture.componentInstance.selectedRows$.next(allowedItems);
      (component as any).displayDeleteBomDialog();

      fixture.detectChanges();
      expect((component as any).deleteBomLines).toHaveBeenCalledWith(['bom-line-id-1', 'bom-line-id-2']);
      expect((component as any).deleteBom).toHaveBeenCalledWith('BomId');
    });

    it(`should display a success toast message when BOM was successfully deleted`, () => {
      translocoService.translateObject = jasmine
        .createSpy('translateObject')
        .and.returnValue(<any>`The BOM was successfully deleted`);

      isDeleteBomSuccess.next(true);

      expect(toastService.success).toHaveBeenCalledWith('The BOM was successfully deleted');
    });

    it(`should display an error toast message when BOM was not successfully deleted`, () => {
      translocoService.translateObject = jasmine
        .createSpy('translateObject')
        .and.returnValue(`Error deleting BOM`);

      isDeleteBomFailure.next(true);

      expect(toastService.error).toHaveBeenCalledWith('Error deleting BOM');
    });

    it(`should display an error toast message when BOM line was not successfully deleted`, fakeAsync(() => {
      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'deleteBomLines');
      spyOn((component as any), 'displayErrorMessage');
      spyOn((component as any), "loadAllBomLines").and.returnValue(Promise.resolve([]));
      spyOn(projectsFacade.isDeleteBomLinesFailure$, 'pipe').and.returnValue(of({ errorMessage: 'error' }));

      (component as any).deleteBomLines(['bom-line-id-1', 'bom-line-id-2']);
      fixture.detectChanges();
      tick();

      expect((component as any).displayErrorMessage).toHaveBeenCalled();
    }));

    it(`should display an error toast message when BOM line was not successfully deleted`, () => {
      translocoService.translateObject = jasmine
        .createSpy('translateObject')
        .and.returnValue('Error deleting BOM item(s)');

      (component as any).displayErrorMessage();

      expect(toastService.error).toHaveBeenCalledWith('Error deleting BOM item(s)');
    });
  });

  describe('Get Supplier Prices', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let getPricesToolbarItem: MEPToolbarItem;
    let isLoadBomLinesSuccessSubject: Subject<any>;

    beforeEach(() => {
      isLoadBomLinesSuccessSubject = new Subject();

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'loadBomLines');
      projectsFacade.selectedBom$ = of(<BomModel>{ id: '123', name: 'bom-name-1' });
      projectsFacade.isLoadBomLinesSuccess$ = isLoadBomLinesSuccessSubject.asObservable();

      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();
      getPricesToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-get-supplier-prices'
      );
    });

    it('should disable get prices button if no row selected from the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(emit).toEqual(true);
    });

    it('should not disable get prices button if there is a row selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, componentId: 'componentId' }],
      } as any);

      expect(emit).toEqual(false);
    });

    [
      "MISSING",
      "",
      undefined,
      null
    ].forEach((componentId) => {
      it(`should disable get prices button if all the selected items are custom items and have componentId = ${componentId} in the grid`, () => {
        let emit: boolean;
        getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
          selectedRowsData: [{ id: 1, catalog: 'Custom', componentId: componentId }],
        } as any);

        expect(emit).toEqual(true);
      });
    });

    it('should enable get prices button if at least one non custom item selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { id: 1, componentId: 'componentId' },
          { id: 1, catalog: 'Custom' },
        ],
      } as any);

      expect(emit).toEqual(false);
    });

    it('should show disabled tooltip text of get prices button if no row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.selectToGetPrice'
      );
    });


    it(`should show disabled tooltip text and disable button of get prices button if over ${GENERAL_CONSTANTS.LIMIT_ITEMS} rows are selected from the grid`, () => {
      let emit: boolean;
      const rows: { id: number, componentId: string }[] = [];
      for (let index = 0; index <= GENERAL_CONSTANTS.LIMIT_ITEMS; index++) {
        rows.push({ id: index, componentId: `componentId-${index}` })
      }

      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: rows
      } as any);

      expect(emit).toEqual(true);
      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.limitItems'
      );
    });

    [
      "MISSING",
      "",
      undefined,
      null
    ].forEach((componentId) => {
      it(`should show disabled tooltip text of get prices button if every rows selected from the grid have componentId = ${componentId}`, () => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate');
        getPricesToolbarItem.tooltipText$.subscribe();
        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1, componentId: componentId, catalog: 'Luckins' }] } as any);

        expect(translocoService.translate).toHaveBeenCalledWith(
          'procurementProjects.projectDetails.bomGrid.operationNotAllowed'
        );
      });
    });

    it('should show disabled tooltip text of get prices button if only custom items are selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, catalog: 'Custom' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.selectToGetPrice'
      );
    });

    it('should show enabled tooltip text of get prices button if there is at least one non custom item row selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { id: 1, componentId: 'componentId' },
          { id: 2, catalog: 'Custom' },
        ],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.getPrice'
      );
    });

    it('should show enabled tooltip text of get prices button if there is a row selected in the grid and which has valid componentId', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, componentId: 'componentId' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.getPrice'
      );
    });

    it('should navigate to pricing screen if publish items for distributor pricing is success', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = of(true);
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, bomId: '123', componentId: 'componentId' }],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});

      expect(router.navigate).toHaveBeenCalledWith(['/pricing']);
    });

    [
      "MISSING",
      "",
      undefined,
      null
    ].forEach((componentId) => {
      it('should show dialog if there are selected rows without componentId', () => {
        const stateService = TestBed.inject(StateService);

        spyOn(stateService, 'publishItemsForDistributorPricing');
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(true),
        });

        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
          selectedRowsData: [{ id: 1, bomId: '123', componentId: componentId }],
        } as any);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        getPricesToolbarItem.itemClicked({});

        expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledTimes(1);
      });
    })

    it('should show error toast if publish items for distributor pricing is failure', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('procurementProjects.projectDetails.bomGrid.pricing.getPriceRequestFailedMessage')
        .and.returnValue('error');
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = of(true);
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, bomId: '123', componentId: 'componentId' }],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});

      expect(toastService.error).toHaveBeenCalledWith('error');
    });

    it(`custom items should be omitted from publishing for distributor pricing`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing');
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary },
          { componentId: 'item-id2', bomId: '123', catalog: Catalog.Custom },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        jasmine.anything(),
        jasmine.anything(),
        [
          jasmine.objectContaining({
            identifier: 'item-id1',
          }),
        ]
      );
      expect(stateService.publishItemsForDistributorPricing).not.toHaveBeenCalledWith(
        jasmine.anything(),
        jasmine.anything(),
        [
          jasmine.objectContaining({
            identifier: 'item-id2',
          }),
        ]
      );
    });

    it(`should default the the identifier and source for items that originate from an unmapped catalog`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing').withArgs(
        jasmine.anything(),
        jasmine.anything(),
        jasmine.arrayContaining([
          jasmine.objectContaining({
            identifier: 'item-id',
            source: IdentifierSource.TOPAZID,
          }),
        ])
      );
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id', bomId: '123', catalog: Catalog.ItemLibrary },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
    });

    [
      {
        item: { componentId: 'bd-001', bomId: '123', catalog: Catalog.BuildingData },
        expected: { identifier: 'bd-001', source: IdentifierSource.BUILDINGDATA },
      },
      {
        item: {
          componentId: 'assembly-001',
          bomId: '123',
          catalog: Catalog.Assemblies,
        },
        expected: { identifier: 'assembly-001', source: IdentifierSource.TOPAZID },
      },
      {
        item: { componentId: 'luckins-001', bomId: '123', catalog: Catalog.Luckins },
        expected: { identifier: 'luckins-001', source: IdentifierSource.LUCKINS },
      },
      {
        item: { componentId: 'luckins-001', bomId: '123', catalog: 'luckins' },
        expected: { identifier: 'luckins-001', source: IdentifierSource.LUCKINS },
      },
      {
        item: { componentId: 'luckins-001', bomId: '123', catalog: 'LUCKINS' },
        expected: { identifier: 'luckins-001', source: IdentifierSource.LUCKINS },
      },
      {
        item: { componentId: 'luckins-001', bomId: '123', catalog: 'LuCkInS' },
        expected: { identifier: 'luckins-001', source: IdentifierSource.LUCKINS },
      },
      {
        item: { componentId: 'upcCode-001', bomId: '123', catalog: Catalog.UpcCode },
        expected: { identifier: 'upcCode-001', source: IdentifierSource.UPCCODE },
      },
      {
        item: {
          componentId: 'topaz-001',
          bomId: '123',
          catalog: Catalog.TopazNaElectrical,
        },
        expected: { identifier: 'topaz-001', source: IdentifierSource.TOPAZID },
      },
    ].forEach((testCase) => {
      it(`should map the correct identifier and source properties based on the catalog item originated'${testCase.item.catalog}' when publishing`, () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'publishItemsForDistributorPricing').withArgs(
          jasmine.anything(),
          jasmine.anything(),
          jasmine.arrayContaining([
            jasmine.objectContaining({
              identifier: testCase.expected.identifier,
              source: testCase.expected.source,
            }),
          ])
        );

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        fixture.componentInstance.gridOptions.onSelectionChanged({ selectedRowsData: [testCase.item] } as any);

        // Act
        getPricesToolbarItem.itemClicked({});

        expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
      });
    });

    it('should show spinner while clicking get prices button', () => {
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id', bomId: '123', catalog: Catalog.TopazNaElectrical },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeTruthy();
    });

    it('should not show busy spinner if publish items for distributor pricing is success', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = of(true);
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id', bomId: '123', catalog: Catalog.TopazNaElectrical },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id: 'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});
      isLoadBomLinesSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });

    it('should refresh the grid with changes only when the pricing request completes successfully', () => {
      component.mepGrid.dxGrid = {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: true, isFinal: true });

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalledWith(true);
    });

    it('should show a success message when the pricing request completes successfully', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.success = jasmine.createSpy('success');

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bomLines$ = of(mockBomLines);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('procurementProjects.projectDetails.bomGrid.pricing.priceUpdateSuccessMessage')
        .and.returnValue('translated-success-message');

      component.mepGrid.dxGrid = {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: true, isFinal: true });

      expect(toastService.success).toHaveBeenCalledWith('translated-success-message');
      expect(mepGrid.gridOptions.dataSource).not.toBeNull();
    });

    it('should show an error message when the pricing request completes unsuccessfully', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.error = jasmine.createSpy('error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.callFake((key) => {
        if (key === 'procurementProjects.projectDetails.bomGrid.pricing.priceUpdateFailedMessage') {
          return <any>'translated-failure-message';
        }

        return <any>'';
      });
      component.mepGrid.dxGrid = {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: false, isFinal: true });

      expect(toastService.error).toHaveBeenCalledWith('translated-failure-message');
    });

    it('should NOT refresh the grid when the pricing request completes unsuccessfully', () => {
      component.mepGrid.dxGrid = {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      } as any;

      component.onPricingStatusHidden({ isSuccess: false, isFinal: true });

      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it(`should use application name while publishing items for pricing`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing');

      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id: '123' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        'app-name',
        '123',
        jasmine.anything()
      );
    });

    it(`should map the bom line properties to a pricing item`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing');
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            componentId: 'item-id1',
            bomId: '123',
            catalog: Catalog.ItemLibrary,
            id: 'bom-line-id',
            requiredQuantity: 100,
            description: 'item-description',
            priceQuantity: 100,
            sourcePrice: 1000,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: '123' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        jasmine.anything(),
        '123',
        jasmine.arrayContaining([
          jasmine.objectContaining({
            componentInstanceId: 'bom-line-id',
            identifier: 'item-id1',
            itemDescription: 'item-description',
            quantity: 100,
            uom: 100,
            budget: 1000,
          }),
        ])
      );
    });

    it(`should specify the bomId for the pricing aggregateId`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing');

      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: '123' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        jasmine.anything(),
        '123',
        jasmine.anything()
      );
    });
  });

  describe('Edit bomLine button', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let editBomLineToolbarItem: MEPToolbarItem;
    let projectsFacade: SxuiProjectsFacade;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'loadBomLines');
      spyOn(projectsFacade, 'selectedBomLines');

      projectsFacade.selectedBom$ = of(<BomModel>{ id: '123', name: 'bom-name-1' });
      projectsFacade.selectedBomLines$ = of([{ id: 'id-1'}] as BomLineResponse[]);;

      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();
      editBomLineToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'editBomLineButton'
      );
    });

    it('should disable edit bomLine button if no row selected from the grid', () => {
      let emit: boolean;
      editBomLineToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(emit).toEqual(true);
    });

    it('should enable edti bomLine button if at least one item is selected in the grid', () => {
      let emit: boolean;
      editBomLineToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, componentId: 'componentId' }],
      } as any);

      expect(emit).toEqual(false);
    });

    it('should show disabled tooltip text of edit bomLine button if no row selected from the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      editBomLineToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.editButton.tooltip'
      );
    });

    it('should show disabled tooltip text of edit bomLine button if at least one items is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      editBomLineToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, catalog: 'Custom' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.editButton.text'
      );
    });

    it('should set displayEditDialog and selectedBomLinesCount when the edit button was clicked', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, bomId: '123', componentId: 'componentId' }],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      editBomLineToolbarItem.itemClicked({});

      expect(component.displayEditDialog).toEqual(true);
      expect(component.selectedBomLinesCount).toEqual(1);
      expect(projectsFacade.selectedBomLines).toHaveBeenCalled();
    });
  });

  it('should reactivate the grid spinner when pricing request completes successfully', () => {
    const fixture = TestBed.createComponent(BomItemGridComponent);
    const component = fixture.componentInstance;
    component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
    component.isGridLoadPanelDisabled = true;
    fixture.detectChanges();
    component.mepGrid.dxGrid = {
      instance: {
        refresh: () => { },
      },
    } as any;

    const pricingStatusComponent = fixture.debugElement
      .query(By.directive(PricingStatusComponent))
      .injector.get(PricingStatusComponent);
    pricingStatusComponent.hidden.emit({ isSuccess: true, isPartialSuccess: false, isFinal: true });

    expect(component.isGridLoadPanelDisabled).toEqual(false);
  });

  it('should ignore any success status changes if the request has not yet completed', () => {
    const toastService = TestBed.inject(ToastService);
    toastService.success = jasmine.createSpy('success');

    const fixture = TestBed.createComponent(BomItemGridComponent);
    const component = fixture.componentInstance;
    component.selectedBom = { name: 'bom-name-1', id: '123' } as BomModel;
    fixture.detectChanges();

    component.mepGrid.dxGrid = {
      instance: {
        refresh: jasmine.createSpy('refresh'),
      },
    } as any;

    const pricingStatusComponent = fixture.debugElement
      .query(By.directive(PricingStatusComponent))
      .injector.get(PricingStatusComponent);
    pricingStatusComponent.hidden.emit({ isSuccess: true, isPartialSuccess: false, isFinal: false });

    expect(toastService.success).not.toHaveBeenCalled();
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
  });

  describe('Grouping selection changed', () => {
    it('should item id always have grouping', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id: '123' } as BomModel;
      fixture.detectChanges();
      component.mepGrid.dxGrid = {
        instance: {
          columnOption: jasmine.createSpy('columnOption'),
        },
      } as any;

      component.mepGrid.gridOptions.grouping.onGroupingSelectionChanged(['supplier']);

      expect(component.mepGrid.dxGrid.instance.columnOption as any).toHaveBeenCalledWith(
        'componentId',
        'groupIndex',
        99
      );
    });
  });

  describe('Item Selection Count', () => {
    it('should display \'item selected\'', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1, compnentId: "componentId-1" }] } as any);
      component.setSelectedItemsText();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.selectedItem'
      );
    })

    it('should display \'items selected\'', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { id: 1, compnentId: "componentId-1" },
          { id: 2, compnentId: "componentId-2" }]
      } as any);
      component.setSelectedItemsText();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.selectedItems'
      );
    })
  })

  describe('On row prepared', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let component: BomItemGridComponent;
    let event: any;

    beforeEach(() => {
      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;
      fixture.detectChanges();
      event = <any>{
        rowType: 'group',
        cells: [
          {
            column: {
              dataField: 'requiredQuantity',
            },
          },
          {
            column: {
              cssClass: 'expand',
            },
          },
        ],
        columns: [
          {
            dataField: 'componentId',
            groupIndex: 99,
          },
        ],
        rowElement: {
          cells: [
            {
              style: {
                visibility: 'visible',
              },
            },
          ],
        },
        groupIndex: 0,
      };
    });

    it('should not hide group summary column values when row type is not group', () => {
      event.rowType = 'cell';

      component.mepGrid.gridOptions.onRowPrepared(event);

      expect(event.rowElement.cells[0].style.visibility).toEqual('visible');
    });

    it('should not hide group summary column values when grid grouped using item id', () => {
      event.groupIndex = 99;

      component.mepGrid.gridOptions.onRowPrepared(event);

      expect(event.rowElement.cells[0].style.visibility).toEqual('visible');
    });

    it('should hide group summary column values when grid grouped other than item di', () => {
      component.mepGrid.gridOptions.onRowPrepared(event);

      expect(event.rowElement.cells[0].style.visibility).toEqual('hidden');
    });
  });

  describe('Quote Button', () => {
    let projectsFacade: SxuiProjectsFacade;
    let fixture: ComponentFixture<BomItemGridComponent>;
    let quoteButtonToolbarItem: MEPToolbarItem;
    let isCreateOrdersSuccessSubject: Subject<any>;
    let isLoadBomLinesSuccessSubject: Subject<any>;
    let isCreateOrdersFailureSubject: Subject<any>;
    let stateService: StateService;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      isCreateOrdersSuccessSubject = new Subject();
      isCreateOrdersFailureSubject = new Subject();
      isLoadBomLinesSuccessSubject = new Subject();

      spyOn(stateService, 'createOrders');
      stateService.isCreateOrdersSuccess$ = isCreateOrdersSuccessSubject.asObservable();
      stateService.isCreateOrdersFailure$ = isCreateOrdersFailureSubject.asObservable();

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(<BomModel>{ id: 'bom-id-1', name: 'bom-name-1' });
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ id: 'project-id-1', name: 'project-name-1' });
      spyOn(projectsFacade, 'loadBomLines');
      spyOn(projectsFacade, 'loadErpRegistrations');

      projectsFacade.isLoadBomLinesSuccess$ = isLoadBomLinesSuccessSubject.asObservable();

      let erpRegistration = { supplierId: '1', isDigital: true };
      sessionStorage.setItem('erpRegistration', JSON.stringify(erpRegistration));

      fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      fixture.detectChanges();
      quoteButtonToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bomOpenQuotePage'
      );
    });

    [true, false].forEach((dialogReturnValue) => {
      it(`should show dialog if there are selected rows without componentId with dialog return ${dialogReturnValue}`, fakeAsync(() => {
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });

        fixture.componentInstance.selectedRows$.next([
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 10,
            size: 'size-2',
            supplierId: 'supplier-id-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ]);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        component.onQuoteButtonClicked();

        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

        tick(100);

        fixture.detectChanges();

        expect(stateService.createOrders).toHaveBeenCalledTimes(dialogReturnValue ? 1 : 0);
      }));

      it(`should show dialog if there are selected rows without componentId with dialog return ${dialogReturnValue}`, fakeAsync(() => {
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });

        fixture.componentInstance.selectedRows$.next([
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 10,
            size: 'size-2',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ]);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        component.onQuoteButtonClicked();
        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

        tick(100);

        fixture.detectChanges();

        expect(stateService.createOrders).toHaveBeenCalledTimes(dialogReturnValue ? 1 : 0);
      }));
    });

    it('should disable Quote button if no row is selected', () => {
      component.selectedRows$.next([]);

      expect(component.quoteButtonDisabled()).toEqual(true);
    });

    it("should disable Quote button if selected row doesn't have componentId", () => {
      component.selectedRows$.next([{ id: 1 }]);

      expect(component.quoteButtonDisabled()).toEqual(true);
    });

    it('should enable Quote button if a row is selected', () => {
      component.selectedRows$.next([{ id: 1, supplierId: '1234', supplierName: 'supplier-name-1', componentId: '123' }]);

      expect(component.quoteButtonDisabled()).toEqual(false);
    });

    it('should not enable Quote button if selected row has null componentId', () => {
      component.selectedRows$.next([{ id: 1, supplierId: null, supplierName: 'supplier-name-1', componentId: null }]);

      expect(component.quoteButtonDisabled()).toEqual(true);
    });

    it('should show disable tooltip text from translocoService if no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      component.selectedRows$.next([]);
      component.getQuoteButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.quoteButton.tooltipForNoItemSelected'
      );
    });

    it('should show disable tooltip text from translocoService if selected row doesnot have componentId', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      component.selectedRows$.next([{ id: 1, componentId: null }]);

      component.getQuoteButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.operationNotAllowed'
      );
    });

    it('should show tooltip text from translocoService if atleast 1 row is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      component.selectedRows$.next([{ id: 1, supplierName: 'supplier-name-1', componentId: '123' }]);

      component.getQuoteButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.quoteButton.text'
      );
    });

    it('should show busy spinner while creating Orders', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 20,
            size: 'size-2',
            sourcePrice: 400,
            supplierId: 'supplier-id-2',
            supplierName: 'supplier-name-2',
            unitPrice: 20,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onQuoteButtonClicked();
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);

      component.hasErpRegistrations('bom-line-id-1');
      expect(spinnerDirective.mepSpinner).toBeFalsy;
    });

    it('should emit an event when create Orders got success', fakeAsync(() => {
      spyOn(fixture.componentInstance.createOrdersSuccess, 'emit');
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onQuoteButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      isCreateOrdersSuccessSubject.next({});

      expect(fixture.componentInstance.createOrdersSuccess.emit).toHaveBeenCalled();
    }));

    it('should stop busy spinner when create Orders got success', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onQuoteButtonClicked();

      isCreateOrdersSuccessSubject.next({});
      isLoadBomLinesSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });

    it('should emit an event when create Orders got failure', fakeAsync(() => {
      spyOn(fixture.componentInstance.createOrdersFailure, 'emit');

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onQuoteButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      isCreateOrdersFailureSubject.next({});

      expect(fixture.componentInstance.createOrdersFailure.emit).toHaveBeenCalled();
    }));

    it('should stop busy spinner when create Orders got failure', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onQuoteButtonClicked();

      isCreateOrdersFailureSubject.next({});
      isLoadBomLinesSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });

    it('should create order with data stored on sessionStorage', () => {
      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'component-name-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: '1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1',
          orders: [],
          catalog: 'catalog-test',
          isAlternate: false,
          originalItem: undefined
        },
      ];

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0].requiredQuantity, selectedRowsData[0].orders)
        .and.returnValue(5);

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = {
        name: 'bom-name-1',
        id: 'bom-id-1',
        applicationName: 'application-name-1',
      } as BomModel;

      component.onQuoteButtonClicked();

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: undefined,
        phaseType: PhaseTypeEnum.Quote,
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            supplierId: '1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 5,
            } as OrderPricing,
            catalog: 'catalog-test',
            isAlternate: false,
            originalItem: undefined
          },
        ],
      });
    });

    it('should create orders when click the quote button', fakeAsync(() => {
      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'component-name-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: 'supplier-id-1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1',
          orders: [],
          catalog: 'catalog-1',
          isAlternate: false,
          originalItem: undefined
        },
        {
          id: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-2',
          description: 'component-name-2',
          manufacturerName: 'manufacturer-name-2',
          requiredQuantity: 10,
          size: 'size-2',
          supplierId: 'supplier-id-1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-2',
          orders: [],
          catalog: 'catalog-2',
          isAlternate: false,
          originalItem: undefined
        },
      ];
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0].requiredQuantity, selectedRowsData[0].orders)
        .and.returnValue(10)
        .withArgs(selectedRowsData[1].requiredQuantity, selectedRowsData[1].orders)
        .and.returnValue(10);
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = {
        name: 'bom-name-1',
        id: 'bom-id-1',
        applicationName: 'application-name-1',
      } as BomModel;

      component.onQuoteButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: undefined,
        phaseType: PhaseTypeEnum.Quote,
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10,
            } as OrderPricing,
            catalog: 'catalog-1',
            isAlternate: false,
            originalItem: undefined
          },
          {
            bomLineId: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            componentName: 'component-name-2',
            manufacturerName: 'manufacturer-name-2',
            size: 'size-2',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-2',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10,
            } as OrderPricing,
            catalog: 'catalog-2',
            isAlternate: false,
            originalItem: undefined
          },
        ],
      });
    }));

    [
      "MISSING",
      "",
      undefined,
      null
    ].forEach((componentId) => {
      it('should show dialog if there are selected rows without componentId', () => {
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(true),
        });

        fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
          selectedRowsData: [{ id: 1, bomId: '123', componentId: componentId }],
        } as any);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        component.onQuoteButtonClicked();

        expect(stateService.createOrders).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Order Button', () => {
    let projectsFacade: SxuiProjectsFacade;
    let fixture: ComponentFixture<BomItemGridComponent>;
    let orderButtonToolbarItem: MEPToolbarItem;
    let isCreateOrdersSuccessSubject: Subject<any>;
    let isLoadBomLinesSuccessSubject: Subject<any>;
    let isCreateOrdersFailureSubject: Subject<any>;
    let stateService: StateService;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      isCreateOrdersSuccessSubject = new Subject();
      isCreateOrdersFailureSubject = new Subject();
      isLoadBomLinesSuccessSubject = new Subject();

      spyOn(stateService, 'createOrders');
      stateService.isCreateOrdersSuccess$ = isCreateOrdersSuccessSubject.asObservable();
      stateService.isCreateOrdersFailure$ = isCreateOrdersFailureSubject.asObservable();

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(<BomModel>{ id: 'bom-id-1', name: 'bom-name-1' });
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ id: 'project-id-1', name: 'project-name-1' });
      spyOn(projectsFacade, 'loadBomLines');
      spyOn(projectsFacade, 'loadErpRegistrations');

      projectsFacade.isLoadBomLinesSuccess$ = isLoadBomLinesSuccessSubject.asObservable();

      let erpRegistration = { supplierId: '1', isDigital: true };
      sessionStorage.setItem('erpRegistration', JSON.stringify(erpRegistration));

      fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      fixture.detectChanges();
      orderButtonToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bomOpenOrderPage'
      );
    });

    [true, false].forEach((dialogReturnValue) => {
      it(`should show dialog if there are selected rows without supplier name with dialog return ${dialogReturnValue}`, fakeAsync(() => {
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });

        fixture.componentInstance.selectedRows$.next([
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 10,
            size: 'size-2',
            supplierId: 'supplier-id-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ]);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        component.onOrderButtonClicked();

        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

        tick(100);

        fixture.detectChanges();

        expect(stateService.createOrders).toHaveBeenCalledTimes(dialogReturnValue ? 1 : 0);
      }));

      it(`should show dialog if there are selected rows without supplierId with dialog return ${dialogReturnValue}`, fakeAsync(() => {
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });

        fixture.componentInstance.selectedRows$.next([
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 10,
            size: 'size-2',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ]);

        component = fixture.componentInstance;
        component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

        component.onOrderButtonClicked();
        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

        tick(100);

        fixture.detectChanges();

        expect(stateService.createOrders).toHaveBeenCalledTimes(dialogReturnValue ? 1 : 0);
      }));
    });

    it('should disable order button if no row is selected', () => {
      component.selectedRows$.next([]);

      expect(component.orderButtonDisabled()).toEqual(true);
    });

    it("should disable order button if selected row doesn't have supplier name", () => {
      component.selectedRows$.next([{ id: 1 }]);

      expect(component.orderButtonDisabled()).toEqual(true);
    });

    it('should enable order button if a row is selected', () => {
      component.selectedRows$.next([{ id: 1, supplierId: '1234', supplierName: 'supplier-name-1' }]);

      expect(component.orderButtonDisabled()).toEqual(false);
    });

    it('should not enable order button if selected row has null supplierId', () => {
      component.selectedRows$.next([{ id: 1, supplierId: null, supplierName: 'supplier-name-1' }]);

      expect(component.orderButtonDisabled()).toEqual(true);
    });

    it('should show disable tooltip text from translocoService if no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      component.selectedRows$.next([]);

      component.getOrderButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.tooltipForNoItemSelected'
      );
    });

    it('should show disable tooltip text from translocoService if selected row doesnot have supplier name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.selectedRows$.next([{ id: 1 }]);

      component.getOrderButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.tooltipForNoSupplier'
      );
    });

    it('should show tooltip text from translocoService if at least 1 row is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.selectedRows$.next([{ id: 1, supplierName: 'supplier-name-1' }]);

      component.getOrderButtonTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.text'
      );
    });

    it('should show disable tooltip text from translocoService for more actions button if no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      component.selectedRows$.next([]);

      component.getMoreActionsBtnTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.moreActionsButton.noItemSelected'
      );
    });

    it('should show disable tooltip text from translocoService for more actions button if are selected more then 100 items', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      let selectedRows = [];

      for(let index = 0; index < 101; index++) {
        selectedRows.push({id: `id-${index}`});
      }

      component.selectedRows$.next(selectedRows);
      component.getMoreActionsBtnTooltip();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.moreActionsButton.moreThenMax'
      );
    });

    it('should create order with data stored on sessionStorage', () => {
      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'component-name-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: '1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1',
          orders: [],
          catalog: 'catalog-test',
          isAlternate: false,
          originalItem: undefined
        },
      ];

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0].requiredQuantity, selectedRowsData[0].orders)
        .and.returnValue(5);

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id: 'bom-id-1', applicationName: 'application-name-1' } as BomModel;

      component.onOrderButtonClicked();

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: undefined,
        phaseType: PhaseTypeEnum.Order,
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            supplierId: '1',
            supplierName: 'supplier-name-1',
            isDigital: true,
            costCode: 'cost-code-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 5,
            } as OrderPricing,
            catalog: 'catalog-test',
            isAlternate: false,
            originalItem: undefined
          },
        ],
      });
    });

    it('should create orders when click the order button', fakeAsync(() => {
      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'component-name-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: 'supplier-id-1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1',
          orders: [],
          catalog: 'catalog-1',
          isAlternate: false,
          originalItem: undefined
        },
        {
          id: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-2',
          description: 'component-name-2',
          manufacturerName: 'manufacturer-name-2',
          requiredQuantity: 10,
          size: 'size-2',
          supplierId: 'supplier-id-1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-2',
          orders: [],
          catalog: 'catalog-2',
          isAlternate: false,
          originalItem: undefined
        },
      ];
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0].requiredQuantity, selectedRowsData[0].orders)
        .and.returnValue(10)
        .withArgs(selectedRowsData[1].requiredQuantity, selectedRowsData[1].orders)
        .and.returnValue(10);
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id: 'bom-id-1', applicationName: 'application-name-1' } as BomModel;

      component.onOrderButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: undefined,
        phaseType: PhaseTypeEnum.Order,
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10,
            } as OrderPricing,
            catalog: 'catalog-1',
            isAlternate: false,
            originalItem: undefined
          },
          {
            bomLineId: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            componentName: 'component-name-2',
            manufacturerName: 'manufacturer-name-2',
            size: 'size-2',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            isDigital: false,
            costCode: 'cost-code-2',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10,
            } as OrderPricing,
            catalog: 'catalog-2',
            isAlternate: false,
            originalItem: undefined
          },
        ],
      });
    }));

    it('should show busy spinner while creating orders', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
          {
            id: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            description: 'description-2',
            manufacturerName: 'manufacturer-name-2',
            requiredQuantity: 20,
            size: 'size-2',
            sourcePrice: 400,
            supplierId: 'supplier-id-2',
            supplierName: 'supplier-name-2',
            unitPrice: 20,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onOrderButtonClicked();
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);

      component.hasErpRegistrations('bom-line-id-1');
      expect(spinnerDirective.mepSpinner).toBeFalsy;
    });

    it('should emit an event when create orders got success', fakeAsync(() => {
      spyOn(fixture.componentInstance.createOrdersSuccess, 'emit');
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onOrderButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      isCreateOrdersSuccessSubject.next({});

      expect(fixture.componentInstance.createOrdersSuccess.emit).toHaveBeenCalled();
    }));

    it('should stop busy spinner when create orders got success', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onOrderButtonClicked();

      isCreateOrdersSuccessSubject.next({});
      isLoadBomLinesSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });

    it('should emit an event when create orders got failure', fakeAsync(() => {
      spyOn(fixture.componentInstance.createOrdersFailure, 'emit');

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onOrderButtonClicked();

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      tick(100);

      isCreateOrdersFailureSubject.next({});

      expect(fixture.componentInstance.createOrdersFailure.emit).toHaveBeenCalled();
    }));

    it('should stop busy spinner when create orders got failure', () => {
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [
          {
            id: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
            requiredQuantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            sourcePrice: 100,
            unitPrice: 10,
            priceQuantity: 1,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      component.onOrderButtonClicked();

      isCreateOrdersFailureSubject.next({});
      isLoadBomLinesSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });
  });

  describe('Add New Button', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: 'BomId' } as BomModel;

      fixture.detectChanges();
    });

    it('should call openSearchPage and redirect to search page', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const openPageSpy = spyOn(sxuiProjectsFacade, 'openSearchPageFromBomItem');
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      fixture.detectChanges();
      fixture.componentInstance.openSearchPage();

      expect(router.navigate).toHaveBeenCalledWith(['/search']);
      expect(openPageSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('getIsDigitalOrder', () => {
    it('should return true when supplierName is on database and isDigitalOrdersEnabled is true', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      fixture.componentInstance.selectedRows$.next([orderMock]);

      spyOn(sxuiProjectsFacade, 'loadErpRegistrations');

      component.isDigitalOrdersEnabled = true;
      const emits = [];
      component.hasErpRegistrations('bom-line-id-1').subscribe((result) => emits.push(result));

      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
      const isDigital = emits[0];

      expect(isDigital).toBeTruthy();
    });

    it('should return false when supplierName is not on database and isDigitalOrdersEnabled is true', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      fixture.componentInstance.selectedRows$.next([orderMock]);

      spyOn(sxuiProjectsFacade, 'loadErpRegistrations');

      component.isDigitalOrdersEnabled = true;
      const emits = [];
      component.hasErpRegistrations('bom-line-id-1').subscribe((result) => emits.push(result));

      actions$.next(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: 'error-message' }));
      const isDigital = emits[0];

      expect(isDigital).toBeFalsy();
    });

    it('should return false when supplierName is not on database and isDigitalOrdersEnabled is false', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      fixture.componentInstance.selectedRows$.next([orderMock]);

      spyOn(sxuiProjectsFacade, 'loadErpRegistrations');

      component.isDigitalOrdersEnabled = false;
      const emits = [];
      component.hasErpRegistrations('bom-line-id-1').subscribe((result) => emits.push(result));

      actions$.next(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: 'error-message' }));
      const isDigital = emits[0];

      expect(isDigital).toBeFalsy();
    });
  });

  describe('Load/Update BomLines', () => {
    let projectsFacade: SxuiProjectsFacade;
    let toastService: ToastService;
    let isLoadBomLinesSuccessSubject: Subject<any>;
    let isLoadBomLinesFailureSubject: Subject<any>;
    let isUpdatedBomLinesSuccessSubject: Subject<any>;
    let isUpdatedBomLinesFailureSubject: Subject<any>;

    beforeEach(() => {
      isLoadBomLinesSuccessSubject = new Subject();
      isLoadBomLinesFailureSubject = new Subject();
      isUpdatedBomLinesSuccessSubject = new Subject();
      isUpdatedBomLinesFailureSubject = new Subject();

      toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'loadBomLines');
      spyOn(projectsFacade, 'updateBomLine');

      projectsFacade.isLoadBomLinesSuccess$ = isLoadBomLinesSuccessSubject.asObservable();
      projectsFacade.isLoadBomLinesFailure$ = isLoadBomLinesFailureSubject.asObservable();
      projectsFacade.isUpdatedBomLineSuccess$ = isUpdatedBomLinesSuccessSubject.asObservable();
      projectsFacade.isUpdatedBomLineFailure$ = isUpdatedBomLinesFailureSubject.asObservable();
    });

    it('should get bomLines from server and populate grid', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

      projectsFacade.bomLines$ = of(mockBomLines);
      fixture.detectChanges();

      isLoadBomLinesSuccessSubject.next(true);

      expect(mepGrid.gridOptions.dataSource).not.toBeNull();
      expect(component.isBusy).toEqual(false);
    });


    ["Topaz", "UpcCode", "Luckins"].forEach((source) => {
      it(`should get bomLines with ${source} reference and populate grid`, () => {
        const fixture = TestBed.createComponent(BomItemGridComponent);
        const component = fixture.componentInstance;
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

        mockBomLine.references.push({ source: source, identifier: '123456789' });
        mockBomLines.items[0] = mockBomLine;
        projectsFacade.bomLines$ = of(mockBomLines);

        fixture.detectChanges();
        component['mapResponse']([mockBomLine]);

        isLoadBomLinesSuccessSubject.next(true);

        expect(mepGrid.gridOptions.dataSource).not.toBeNull();
        expect(component.isBusy).toEqual(false);
      });
    });

    it('should get bomLines from multiple pages and populate grid', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

      mockBomLines.totalItems = mockBomLines.totalPages = 2;
      mockBomLines.items.push(mockBomLine);
      projectsFacade.bomLines$ = of(mockBomLines);

      fixture.detectChanges();

      isLoadBomLinesSuccessSubject.next(true);

      expect(mepGrid.gridOptions.dataSource).not.toBeNull();
      expect(component.isBusy).toEqual(false);
    });

    it('should displayed a tost message error when failed to laod bomLines from server', () => {
      mockTranslateObject('procurementProjects.loadBomLinesFailure', 'Failed to load bomLines');

      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

      projectsFacade.bomLines$ = of(undefined);
      fixture.detectChanges();

      isLoadBomLinesFailureSubject.next(true);

      expect(mepGrid.gridOptions.dataSource).toEqual([]);
      expect(component.isBusy).toEqual(false);
      expect(toastService.error).toHaveBeenCalledWith('Failed to load bomLines', null, 1000);
    });

    it('should update the costCode of bomLine item and display an success message', () => {
      mockTranslateObject('procurementProjects.updateBomLineSuccess', 'The bomLine was updated');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const rowUpdateArgs = <any>{
        newData: { costCode: '123' },
        oldData: { id: '1', costCode: '456' },
      };

      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      isUpdatedBomLinesSuccessSubject.next(true);

      expect(projectsFacade.updateBomLine).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The bomLine was updated', null, 1000);
    });

    it('should not update the costCode of bomLine item and display an error message', () => {
      mockTranslateObject('procurementProjects.updateBomLineFailure', 'The bomLine was not updated');

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const rowUpdateArgs = <any>{
        newData: { costCode: '123' },
        oldData: { costCode: '456' },
      };

      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

      isUpdatedBomLinesFailureSubject.next(true);

      expect(projectsFacade.updateBomLine).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('The bomLine was not updated', null, 1000);
    });

    it('should not update the costCode of bomLine when newCostCode equal with oldCostCod', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const rowUpdateArgs = <any>{
        newData: { costCode: '123' },
        oldData: { costCode: '123' },
      };

      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

      isUpdatedBomLinesFailureSubject.next(true);

      expect(projectsFacade.updateBomLine).not.toHaveBeenCalled();
    });
  });

  describe('onCloseEditDialogPopup', () => {
    it('should set the displayEditDialog to false when dialog is close', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;
      projectsFacade.bomLines$ = of(mockBomLines);

      fixture.detectChanges();
      component.onCloseEditDialogPopup();

      expect(component.displayEditDialog).toEqual(false);
    });
  });

  describe('onEditCompleted', () => {
    let projectsFacade: SxuiProjectsFacade;
    let toastService: ToastService;
    let isLoadBomLinesBatchSuccessSubject: Subject<any>;
    let isLoadBomLinesBatchFailureSubject: Subject<any>;

    beforeEach(() => {
      isLoadBomLinesBatchSuccessSubject = new Subject();
      isLoadBomLinesBatchFailureSubject = new Subject();

      toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'loadBomLinesBatch');

      projectsFacade.bomLines$ = of(mockBomLines);
      projectsFacade.selectedBomLines$ = of([{ id: 'id-1'}, {id: 'id-2'}] as BomLineResponse[]);
      projectsFacade.isLoadBomLinesBatchSuccess$ = isLoadBomLinesBatchSuccessSubject.asObservable();
      projectsFacade.isLoadBomLinesBatchFailure$ = isLoadBomLinesBatchFailureSubject.asObservable();
    });

    it('should get bomLines from server and populate grid', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const component = fixture.componentInstance;

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

      fixture.detectChanges();
      component.onEditCompleted();
      isLoadBomLinesBatchSuccessSubject.next(true);

      expect(component.isBusy).toEqual(false);
      expect(mepGrid.gridOptions.dataSource).not.toBeNull();
      expect(projectsFacade.loadBomLinesBatch).toHaveBeenCalled();
    });

    it('should displayed a tost message error when failed to laod bomLines from server', () => {
      mockTranslateObject('procurementProjects.loadBomLinesFailure', 'Failed to load bomLines');

      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      component.selectedBom = { name: 'BomName', id: '1' } as BomModel;

      fixture.detectChanges();
      component.onEditCompleted();
      isLoadBomLinesBatchFailureSubject.next(true);

      expect(component.isBusy).toEqual(false);
      expect(mepGrid.gridOptions.dataSource).toEqual([]);
      expect(projectsFacade.loadBomLinesBatch).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to load bomLines', null, 1000);
    });
  });

  describe('assignProjectPopupVisible', () => {

    beforeEach(() => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id: '1', projectId: null } as BomModel;
    });

    it('should set assignProjectPopupVisible to true', () => {
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.assignProjectPopupVisible).toBe(true);
    });

    it('should set assignProjectPopupVisible to false', () => {
      component.ngOnInit();
      fixture.detectChanges();

      component.setAssignProjectPopupVisible(false);
      fixture.detectChanges();

      expect(component.assignProjectPopupVisible).toBe(false);
    });

    it('should set manageProjectPopupVisible to specified value', () => {
      component.setManageProjectPopupVisible(false);
      fixture.detectChanges();

      expect(component.manageProjectPopupVisible).toBe(false);
    });

    it('should openPreviousPopup', () => {
      component.openPreviousPopup();
      fixture.detectChanges();

      expect(component.assignProjectPopupVisible).toBe(true);
      expect(component.manageProjectPopupVisible).toBe(false);
    });
  });

  describe('refreshButtonDisabled', () => {
    it('should disable refresh button if any selected row has no supplier name or supplier id', () => {
      component.selectedRows$.next([
        { supplierName: 'Supplier 1', supplierId: '1' },
        { supplierName: '', supplierId: null },
      ]);
      expect(component.refreshButtonDisabled()).toBe(true);
    });

    it('should not disable refresh button if all selected rows have supplier name and supplier id', () => {
      component.selectedRows$.next([
        { supplierName: 'Supplier 1', supplierId: '1' },
        { supplierName: 'Supplier 2', supplierId: '2' },
      ]);

      expect(component.refreshButtonDisabled()).toBe(false);
    });

    describe('refreshButtonTooltip', () => {
    it('should return tooltip for no supplier if any selected row has no supplier name', () => {
      component.selectedRows$.next([
        { supplierName: 'Supplier 1', supplierId: '1' },
        { supplierName: '', supplierId: '2' }]);

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.refreshButtonTooltip();
      expect(translocoService.translate).toHaveBeenCalledWith('procurementProjects.projectDetails.bomGrid.refreshPrices.tooltipForNoSupplier');
    });

    it('should return default tooltip if all selected rows have supplier name', () => {
      component.selectedRows$.next([
        { supplierName: 'Supplier 1', supplierId: '1' },
        { supplierName: 'Supplier 2', supplierId: '2' },
      ]) ;

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.refreshButtonTooltip();
      expect(translocoService.translate).toHaveBeenCalledWith('procurementProjects.projectDetails.bomGrid.refreshPrices.text');
    });
  });
});

  describe('refreshBtnClick', () => {
  let isRefreshPricesSuccessSubject: Subject<any>;
  let isRefreshPricesFailureSubject: Subject<any>;
  let mockRefreshRequest: RefreshItemPricesRequest;
  let mockRefreshPricesItems: RefreshItemPriceView;
  let mockSelectedBomLine: any;
  let projectsFacade: SxuiProjectsFacade;
  let stateService: StateService;

  beforeEach(() => {
    projectsFacade = TestBed.inject(SxuiProjectsFacade);
    stateService = TestBed.inject(StateService);

    isRefreshPricesSuccessSubject = new Subject();
    isRefreshPricesFailureSubject = new Subject();

    projectsFacade.isRefreshPricesSuccess$ = isRefreshPricesSuccessSubject.asObservable();
    projectsFacade.isRefreshPricesFailure$ = isRefreshPricesFailureSubject.asObservable();
  });

  it('should call refreshPrices with correct parameters', () => {
    component.selectedBom = { name: 'BomName', id: 'mockAggregateId' } as BomModel;

    mockSelectedBomLine = {
      id: 'mockComponentId',
      catalog: 'mockSource',
      componentId: 'mockIdentifier',
      description: 'mockItemDescription',
      size: 'mockSize',
      requiredQuantity: 1,
      priceQuantity: 1,
      supplierId: 'mockDistributorId',
      supplierName: 'mockDistributorName',
    };

    mockRefreshPricesItems = {
      componentId: 'mockComponentId',
      source: 'mockSource',
      identifier: 'mockIdentifier',
      itemDescription: 'mockItemDescription',
      size: 'mockSize',
      quantity: 1,
      uom: 1,
      distributorId: 'mockDistributorId',
      distributorName: 'mockDistributorName',
    };

    mockRefreshRequest = {
      aggregateId: 'mockAggregateId',
      applicationId: 'SupplierXchange',
      items: [mockRefreshPricesItems],
    };

    const refreshPricesSpy = spyOn(projectsFacade, 'refreshPrices');
    const stateServiceSpy = spyOn(stateService, 'createHubConnection');
    spyOn(projectsFacade.selectedBomLines$, 'pipe').and.returnValue(of([mockSelectedBomLine]));

    component.refreshBtnClick();
    isRefreshPricesSuccessSubject.next({ pricingRequestId: 'mockPricingRequestId' });
    fixture.detectChanges();

    expect(component.isBusy).toEqual(true);
    expect(stateServiceSpy).toHaveBeenCalledWith('mockPricingRequestId', true);
    expect(refreshPricesSpy).toHaveBeenCalledWith(mockRefreshRequest);
  });

  it('should call refreshPrices with correct parameters when it is failing to refresh the prices', () => {
    const stateServiceSpy = spyOn(stateService, 'createHubConnection');
    const toastService = TestBed.inject(ToastService);
    spyOn(toastService, 'error');

    const transloco = TestBed.inject(TranslocoService);
    transloco.translateObject = jasmine
    .createSpy('translateObject')
    .and.returnValue('Failed to refresh the prices');

    component.refreshBtnClick();
    isRefreshPricesFailureSubject.next(true);
    fixture.detectChanges();

    expect(component.isBusy).toEqual(false);
    expect(stateServiceSpy).not.toHaveBeenCalled();
    expect(toastService.error).toHaveBeenCalledWith('Failed to refresh the prices', null, 1000);
  });
  });
});
