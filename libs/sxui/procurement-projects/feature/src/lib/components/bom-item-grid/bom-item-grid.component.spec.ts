import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { MEPGridComponent, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BomItemGridComponent } from './bom-item-grid.component';
import { StateService } from '../../application-services/state.service';
import { EMPTY, of, Subject } from 'rxjs';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { IdentifierSource } from '@hcworkspace/shared/content/distributor/pricing/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { BomService, SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BomGridColumnDefinition } from './configuration/bom-item-grid-column-definition';
import { PricingStatusComponent } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { BomItemGridConfig } from './configuration/bom-item-grid.config';
import { BomLineModel, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BomOrderCalculationService } from '../../services/bom-order-calculation.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { ErpSync, ProjectInfo } from '@hcworkspace/sxui/orders/model';

describe('BomGridComponent', () => {
  let actions$: Subject<any>;
  let component: BomItemGridComponent;
  let fixture: ComponentFixture<BomItemGridComponent>;
  let dialogServiceStub: MepDialogService;

  const orderMock = {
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

  const mockProjectInfo = {
    id: 'test-id',
    name: 'test-name'
  } as ProjectInfo

  beforeEach(waitForAsync(() => {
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

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      projectInfo$: EMPTY,
      createOrders: () => {},
      publishItemsForDistributorPricing: () => {},
    });

    dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedBom$: EMPTY,
      selectedProject$: EMPTY,
    });

    const bomServiceStub = {
      getDataSourceConfiguration: () => {},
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
      calculateOutstandingQuantity(bomLine: BomLineModel) {
        return 0;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],

      declarations: [
        BomItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
        MockComponent(PricingStatusComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: BomService, useFactory: () => bomServiceStub },
        { provide: BomGridColumnDefinition, useFactory: () => bomGridColumnDefinitionStub },
        { provide: BomItemGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: BomOrderCalculationService, useFactory: () => bomOrderCalculationServiceStub },
        provideMockActions(() => actions$),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BomItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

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
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });

    it('should enable column picker', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.showColumnPicker).toBeTruthy();
    });

    it('should enable column grouping', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.showColumnGrouping).toBeTruthy();
    });

    it('should create the custom store for the bom items datagrid', () => {
      const BOM_ID = '73bfe32a-37f1-4fe6-ac16-24f22750dcac';
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of({ accessToken: 'access-token' } as any);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bom$ = of(<BomModel>{ id: BOM_ID, name: 'bom-name-1' });

      const fixture = TestBed.createComponent(BomItemGridComponent);
      const component = fixture.componentInstance;
      component.selectedBom = { id: BOM_ID } as BomModel;

      const bomService = TestBed.inject(BomService);
      spyOn(bomService, 'getDataSourceConfiguration')
        .withArgs({ bomId: BOM_ID, authorizationToken: 'access-token' })
        .and.returnValue({ dataSource: ['item 1', 'item 2'], store: {} } as any);

      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
    });

    describe('groupItems', () => {
      it('should set configuration for "requiredQuantity", "orderedQuantity" and "outstandingQuantity" columns', () => {
        const columnDefinition = TestBed.inject(BomGridColumnDefinition);
        const fixture = TestBed.createComponent(BomItemGridComponent);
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

  describe('Get Supplier Prices', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let getPricesToolbarItem: MEPToolbarItem;

    beforeEach(() => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(<BomModel>{ id: '123', name: 'bom-name-1' });
      fixture = TestBed.createComponent(BomItemGridComponent);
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
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

      expect(emit).toEqual(false);
    });

    it('should disable get prices button if all the selected items are custom items in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, catalog: 'Custom' }],
      } as any);

      expect(emit).toEqual(true);
    });

    it('should enable get prices button if at least one non custom item selected in the grid', () => {
      let emit: boolean;
      getPricesToolbarItem.disableItem$.subscribe((result) => (emit = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1 }, { id: 1, catalog: 'Custom' }],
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
        selectedRowsData: [{ id: 1 }, { id: 2, catalog: 'Custom' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.pricing.getPrice'
      );
    });

    it('should show enabled tooltip text of get prices button if there is a row selected in the grid', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      getPricesToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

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
        selectedRowsData: [{ id: 1, bomId: '123' }],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});

      expect(router.navigate).toHaveBeenCalledWith(['/pricing']);
    });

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
        selectedRowsData: [{ id: 1, bomId: '123' }],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});

      expect(toastService.error).toHaveBeenCalledWith('error');
    });

    it(`custom items should be omitted from publishing for distributor pricing`, () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'publishItemsForDistributorPricing');
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary, priceLaborUnitDisplayValue: '' },
          { componentId: 'item-id2', bomId: '123', catalog: Catalog.Custom, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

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
          { componentId: 'item-id', bomId: '123', catalog: Catalog.ItemLibrary, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
    });

    [
      {
        item: { componentId: 'bd-001', bomId: '123', catalog: Catalog.BuildingData, priceLaborUnitDisplayValue: '' },
        expected: { identifier: 'bd-001', source: IdentifierSource.BUILDINGDATA },
      },
      {
        item: {
          componentId: 'assembly-001',
          bomId: '123',
          catalog: Catalog.Assemblies,
          priceLaborUnitDisplayValue: '',
        },
        expected: { identifier: 'assembly-001', source: IdentifierSource.TOPAZID },
      },
      {
        item: { componentId: 'luckins-001', bomId: '123', catalog: Catalog.Luckins, priceLaborUnitDisplayValue: '' },
        expected: { identifier: 'luckins-001', source: IdentifierSource.LUCKINS },
      },
      {
        item: {
          componentId: 'topaz-001',
          bomId: '123',
          catalog: Catalog.TopazNaElectrical,
          priceLaborUnitDisplayValue: '',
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
        component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

        fixture.componentInstance.gridOptions.onSelectionChanged({ selectedRowsData: [testCase.item] } as any);

        // Act
        getPricesToolbarItem.itemClicked({});

        expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalled();
      });
    });

    it('should show spinner while clicking get prices button', () => {
      fixture.componentInstance.gridOptions.onSelectionChanged({
        selectedRowsData: [
          { componentId: 'item-id', bomId: '123', catalog: Catalog.TopazNaElectrical, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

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
          { componentId: 'item-id', bomId: '123', catalog: Catalog.TopazNaElectrical, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id:'BomId' } as BomModel;

      getPricesToolbarItem.itemClicked({});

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
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id:'123' } as BomModel;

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
            priceLaborUnitDisplayValue: '',
            id: 'bom-line-id',
            requiredQuantity: 100,
            description: 'item-description',
            priceQuantity: 100,
            sourcePrice: 1000,
          },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'123' } as BomModel;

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
          { componentId: 'item-id1', bomId: '123', catalog: Catalog.ItemLibrary, priceLaborUnitDisplayValue: '' },
        ],
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'BomName', id:'123' } as BomModel;

      // Act
      getPricesToolbarItem.itemClicked({});

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        jasmine.anything(),
        '123',
        jasmine.anything()
      );
    });
  });

  it('should reactivate the grid spinner when pricing request completes successfully', () => {
    const fixture = TestBed.createComponent(BomItemGridComponent);
    const component = fixture.componentInstance;
    component.isGridLoadPanelDisabled = true;
    fixture.detectChanges();
    component.mepGrid.dxGrid = {
      instance: {
        refresh: () => {},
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

  describe('On row prepared', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let component: BomItemGridComponent;
    let event: any;

    beforeEach(() => {
      fixture = TestBed.createComponent(BomItemGridComponent);
      component = fixture.componentInstance;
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

  describe('Order Button', () => {
    let fixture: ComponentFixture<BomItemGridComponent>;
    let orderButtonToolbarItem: MEPToolbarItem;
    let isCreateOrdersSuccessSubject: Subject<any>;
    let isCreateOrdersFailureSubject: Subject<any>;
    let stateService: StateService;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      isCreateOrdersSuccessSubject = new Subject();
      isCreateOrdersFailureSubject = new Subject();
      spyOn(stateService, 'createOrders');
      stateService.isCreateOrdersSuccess$ = isCreateOrdersSuccessSubject.asObservable();
      stateService.isCreateOrdersFailure$ = isCreateOrdersFailureSubject.asObservable();
      stateService.projectInfo$ = of({ id: undefined, name: undefined } as ProjectInfo);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(<BomModel>{ id: 'bom-id-1', name: 'bom-name-1' });
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ id: 'project-id-1', name: 'project-name-1' });
      spyOn(projectsFacade, 'loadErpRegistrations');

      let erpRegistration = { supplierId: '1', isDigital: true };
      sessionStorage.setItem('erpRegistration', JSON.stringify(erpRegistration));

      fixture = TestBed.createComponent(BomItemGridComponent);
      fixture.detectChanges();
      orderButtonToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-open-order-page'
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
        component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

        orderButtonToolbarItem.itemClicked({});

        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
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
        component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

        orderButtonToolbarItem.itemClicked({});

        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
        fixture.detectChanges();

        expect(stateService.createOrders).toHaveBeenCalledTimes(dialogReturnValue ? 1 : 0);
      }));
    });

    it('should disable order button if no row is selected', () => {
      let disabled: boolean;
      orderButtonToolbarItem.disableItem$.subscribe((result) => (disabled = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(disabled).toEqual(true);
    });

    it("should disable order button if selected row doesn't have supplier name", () => {
      let disabled: boolean;
      orderButtonToolbarItem.disableItem$.subscribe((result) => (disabled = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

      expect(disabled).toEqual(true);
    });

    it('should enable order button if a row is selected', () => {
      let disabled: boolean;
      orderButtonToolbarItem.disableItem$.subscribe((result) => (disabled = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, supplierId: '1234' , supplierName: 'supplier-name-1' }],
      } as any);

      expect(disabled).toEqual(false);
    });

    it('should not enable order button if selected row has null supplierId', () => {
      let disabled: boolean;
      orderButtonToolbarItem.disableItem$.subscribe((result) => (disabled = result));
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, supplierId: null , supplierName: 'supplier-name-1' }],
      } as any);

      expect(disabled).toEqual(true);
    });

    it('should show disable tooltip text from translocoService if no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      orderButtonToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.tooltip'
      );
    });

    it('should show disable tooltip text from translocoService if selected row doesnot have supplier name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      orderButtonToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 1 }] } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.tooltip'
      );
    });

    it('should show tooltip text from translocoService if atleast 1 row is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');
      orderButtonToolbarItem.tooltipText$.subscribe();
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData: [{ id: 1, supplierName: 'supplier-name-1' }],
      } as any);

      expect(translocoService.translate).toHaveBeenCalledWith(
        'procurementProjects.projectDetails.bomGrid.orderButton.text'
      );
    });

    it('should create order with data stored on sessionStorage', () => {
      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'description-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: '1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1'
        }
      ];

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0])
        .and.returnValue(5)

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id:'bom-id-1', applicationName: 'application-name-1' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: new ErpSync(),
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            currency: 'USD',
            description: 'description-1',
            manufacturer: 'manufacturer-name-1',
            quantity: 5,
            size: 'size-1',
            supplierId: '1',
            supplierName: 'supplier-name-1',
            unitPrice: 10,
            uomQuantity: 1,
            isDigital: true,
            costCode: 'cost-code-1'
          }
        ],
      });
    });

    it('should create order with item and projectInfo stored on sessionStorage', () => {
      let fixture: ComponentFixture<BomItemGridComponent>;
      let stateService: StateService;
      let orderButtonToolbarItem: MEPToolbarItem;

      const selectedRowsData: any[] = [
        {
          id: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          description: 'description-1',
          manufacturerName: 'manufacturer-name-1',
          requiredQuantity: 10,
          size: 'size-1',
          supplierId: '1',
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-1'
        }
      ];

      stateService = TestBed.inject(StateService);
      stateService.projectInfo$ = of(mockProjectInfo);

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(<BomModel>{ id: 'bom-id-1', name: 'bom-name-1' });
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ });

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0])
        .and.returnValue(5)

      fixture = TestBed.createComponent(BomItemGridComponent);
      fixture.detectChanges();

      orderButtonToolbarItem = fixture.componentInstance.mepGrid.gridOptions.toolbarOptions.items.find(
        (i) => i.id === 'bom-open-order-page'
      );

      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id:'bom-id-1', applicationName: 'application-name-1' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'test-id',
        projectName: 'test-name',
        applicationName: 'application-name-1',
        erpSync: new ErpSync(),
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            currency: 'USD',
            description: 'description-1',
            manufacturer: 'manufacturer-name-1',
            quantity: 5,
            size: 'size-1',
            supplierId: '1',
            supplierName: 'supplier-name-1',
            unitPrice: 10,
            uomQuantity: 1,
            isDigital: true,
            costCode: 'cost-code-1'
          }
        ],
      });
    });

    it('should create orders when click the order button', () => {
      const selectedRowsData: any[] = [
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
          costCode: 'cost-code-1'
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
          supplierName: 'supplier-name-1',
          sourcePrice: 100,
          unitPrice: 10,
          priceQuantity: 1,
          costCode: 'cost-code-2'
        },
      ];
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(selectedRowsData[0])
        .and.returnValue(5)
        .withArgs(selectedRowsData[1])
        .and.returnValue(10);
      fixture.componentInstance.mepGrid.gridOptions.onSelectionChanged({
        selectedRowsData,
      } as any);

      component = fixture.componentInstance;
      component.selectedBom = { name: 'bom-name-1', id:'bom-id-1', applicationName: 'application-name-1' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());

      expect(stateService.createOrders).toHaveBeenCalledWith({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        applicationName: 'application-name-1',
        erpSync: new ErpSync(),
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catalog-number-1',
            componentId: 'component-id-1',
            currency: 'USD',
            description: 'description-1',
            manufacturer: 'manufacturer-name-1',
            quantity: 5,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            unitPrice: 10,
            uomQuantity: 1,
            isDigital: false,
            costCode: 'cost-code-1'
          },
          {
            bomLineId: 'bom-line-id-2',
            catalogNumber: 'catalog-number-2',
            componentId: 'component-id-2',
            currency: 'USD',
            description: 'description-2',
            manufacturer: 'manufacturer-name-2',
            quantity: 10,
            size: 'size-2',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            unitPrice: 10,
            uomQuantity: 1,
            isDigital: false,
            costCode: 'cost-code-2'
          },
        ],
      });
    });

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
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      orderButtonToolbarItem.itemClicked({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);

      component.hasErpRegistrations('bom-line-id-1');
      expect(spinnerDirective.mepSpinner).toBeFalsy;
    });

    it('should emit an event when create orders got success', () => {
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
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
      isCreateOrdersSuccessSubject.next({});

      expect(fixture.componentInstance.createOrdersSuccess.emit).toHaveBeenCalled();
    });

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
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      isCreateOrdersSuccessSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });

    it('should emit an event when create orders got failure', () => {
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
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      component.hasErpRegistrations('bom-line-id-1');
      actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
      isCreateOrdersFailureSubject.next({});

      expect(fixture.componentInstance.createOrdersFailure.emit).toHaveBeenCalled();
    });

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
      component.selectedBom = { name: 'BomName', id:'BomId' } as BomModel;

      orderButtonToolbarItem.itemClicked({});

      isCreateOrdersFailureSubject.next({});
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeFalsy();
    });
  });

  describe('User-defined Price Notifications', () => {
    it('should show when the supplier price is user-defined', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: 'supplierPrice' },
        data: {
          priceOrigin: 'UserDefined',
        },
      });

      expect(result.visible).toEqual(true);
    });

    it('should NOT show when the supplier price is not user-defined', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        column: { dataField: 'supplierPrice' },
        data: {
          priceOrigin: undefined,
        },
      });

      expect(result.visible).toEqual(false);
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

  describe('getProjectInfo', () => {
    it('should set the projectInfo from state', () => {
      const fixture = TestBed.createComponent(BomItemGridComponent);
      const stateService = TestBed.inject(StateService);
      const component = fixture.componentInstance;

      fixture.componentInstance.selectedRows$.next([orderMock]);

      stateService.projectInfo$ = of(mockProjectInfo);

      fixture.detectChanges();

      expect(component.projectInfo).toEqual(mockProjectInfo);
    });
  });
});
