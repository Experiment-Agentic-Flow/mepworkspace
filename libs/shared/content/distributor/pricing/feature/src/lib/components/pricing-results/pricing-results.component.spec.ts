import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of, EMPTY, BehaviorSubject, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingStatusComponent } from '../pricing-status/pricing-status.component';
import { PricingResultsComponent } from './pricing-results.component';
import { DxTooltipModule } from 'devextreme-angular';
import { defaultCustomButtonToolbarItem, MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';

class StubComponent {}

describe('PriceResultsComponent', () => {
  let component: PricingResultsComponent;
  let fixture: ComponentFixture<PricingResultsComponent>;

  beforeEach(async () => {
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      selectedDistributors$: of([]),
      correlationId$: of(undefined),
    });
    const stateServiceStub = MockService(StateService, {
      sessionToken$: EMPTY,
      startingBreadcrumb$: of([]),
    });
    const distributorPricingService = MockService(DistributorPricingService, {
      getPricingResultsDataSource: () => <any>{},
      acceptDistributorPrice: (id: string, distributorId: string) => EMPTY,
      clearAcceptedDistributorPrice: (id: string) => EMPTY,
      applyPricingSelections: (id: string) => EMPTY,
      getPriceAvailableItemsCount: (correlationId: string) => EMPTY,
    });

    const routes: Routes = [
      {
        path: '',
        component: StubComponent,
      },
    ];

    const columnDefinitionsStub = MockService(PricingResultsGridColumnDefinition, {
      acceptedPrice: {},
      budget: {},
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterTestingModule.withRoutes(routes),
        MockModule(DxTooltipModule),
      ],
      declarations: [
        PricingResultsComponent,
        MockComponent(MEPGridComponent),
        MockComponent(PricingStatusComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DistributorPricingService, useFactory: () => distributorPricingService },
        { provide: PricingResultsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(PricingResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('pricingResultsGrid', () => {
    let mepGrid: MEPGridComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should not allow grid editing', () => {
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should enable remoteOperations', () => {
      expect(mepGrid.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should set pagesize to 100', () => {
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should have the spinner disabled initially', () => {
      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });

    it('should use correlation id to get datasource configured', () => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{ accessToken: 'access-token' });
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = of('correlation-Id');

      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'getPricingResultsDataSource')
        .withArgs({ correlationId: 'correlation-Id', authorizationToken: 'access-token' })
        .and.returnValue(['item 1', 'item 2'] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
    });

    it('should set toolbar to visible', () => {
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
    });

    it('should create toolbar items', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate').and.returnValues('Select Lowest Price');
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const expectedToolbarItems = [
        {
          ...defaultCustomButtonToolbarItem,
          id: 'select-lowest-price-button',
          text: 'Select Lowest Price',
          itemClicked: (_: any) => {
            component.onSelectLowestPrice();
          },
        },
      ];
      const toolbarItems = component.gridOptions.toolbarOptions.items;
      expect(toolbarItems).toBeDefined();
      expect(toolbarItems.length).toEqual(1);
      expect(toolbarItems[0].id).toEqual(expectedToolbarItems[0].id);
      expect(translationSpy).toHaveBeenCalled();
    });

    it('should show filter option', () => {
      expect(mepGrid.gridOptions.filterRow.visible).toBeTruthy();
    });
  });

  describe('Pricing Status Component', () => {
    let pricingStatusComponent: PricingStatusComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);
    });

    it('should NOT refresh the grid when the pricing status closes with failure', () => {
      pricingStatusComponent.hidden.emit(false);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it('should refresh grid when the pricing status closes with success', () => {
      pricingStatusComponent.hidden.emit(true);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should reactivate the grid spinner when status closes with success', () => {
      component.isGridLoadPanelDisabled = true;

      pricingStatusComponent.hidden.emit(true);
      fixture.detectChanges();

      expect(component.isGridLoadPanelDisabled).toEqual(false);
    });
  });

  describe('onCellClicked', () => {
    let distributorPricingService: DistributorPricingService;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'acceptDistributorPrice')
        .withArgs('12345', '6789')
        .and.returnValue(of(<any>{}));

      spyOn(distributorPricingService, 'clearAcceptedDistributorPrice')
        .withArgs('12345')
        .and.returnValue(of(<any>{}));

      spyOn(component.mepGrid.dxGrid.instance, 'refresh');
    });

    it('should set selected distributor price as accepted price and refresh the grid', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).toHaveBeenCalledWith('12345', '6789');
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should not set selected distributor price if price not exists', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: false }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should not set selected distributor price if we clicked on a non data row', () => {
      component.onCellClicked({
        rowType: 'heading',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should not set selected distributor price if it is not a distributor price column', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: 'acceptedprice' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should clear selected distributor price and refresh the grid if the distributor was already selected ', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: true, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.clearAcceptedDistributorPrice).toHaveBeenCalledWith('12345');
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('Should not increase the selected price count if there is already a distributor selected for that row', () => {
      let result;
      component.priceSelectedCount$.subscribe((c) => {
        result = c;
      });

      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: {
          distributors: [
            { distributorId: '6789', isSelected: false, isPriceExists: true },
            { distributorId: '213', isSelected: true, isPriceExists: true },
          ],
        },
      } as any);

      expect(result).toEqual(0);
    });
  });

  describe('applySelectionsButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.priceResultsPage.applySelections', undefined, 'en')
        .and.returnValue('translated-label');

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;

      expect(btnApplySelections.textContent).toContain('translated-label');
    });

    it('should be disabled if there are no prices selected', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject(0);
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      expect(btnApplySelections.disabled).toBe(true);
    });

    it('should be enabled if there prices are selected', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject(0);
      component.priceSelectedCount$.next(1);
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      expect(btnApplySelections.disabled).toBe(false);
    });

    it('should navigate to the summary page on apply selections success', () => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'summary', path: '/summary' }]);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject<number>(1);
      const router = TestBed.inject(Router);

      spyOn(router, 'navigate');
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const applyPricingSelectionsSuccessSubject = new Subject<any>();
      distributorPricingFacade.isApplyPricingSelectionsSuccess$ = applyPricingSelectionsSuccessSubject.asObservable();
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      btnApplySelections.click();
      fixture.detectChanges();

      applyPricingSelectionsSuccessSubject.next({});
      fixture.detectChanges();

      expect(router.navigate).toHaveBeenCalledWith(['/summary']);
    });
  });

  describe('Select Lowest Price', () => {
    it('should not select lowest price when operation is in progress', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectLowestPriceSpy = spyOn(distributorPricingFacade, 'selectLowestPrice');
      const isSelectLowestPriceSuccess = new Subject();
      distributorPricingFacade.isSelectLowestPriceSuccess$ = <any>isSelectLowestPriceSuccess.asObservable();

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      component.onSelectLowestPrice();
      fixture.detectChanges();
      component.onSelectLowestPrice();
      fixture.detectChanges();

      expect(selectLowestPriceSpy).toHaveBeenCalledTimes(1);
    });

    it('should refresh the grid and emit new selection count when select lowest price is successfully processed', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      const priceSelectedCountSpy = spyOn(component.priceSelectedCount$, 'next');
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectLowestPriceSpy = spyOn(distributorPricingFacade, 'selectLowestPrice');
      const selectLowestPriceSuccessSubject = new Subject<any>();
      distributorPricingFacade.isSelectLowestPriceSuccess$ = selectLowestPriceSuccessSubject.asObservable();
      fixture.detectChanges();

      component.gridOptions.toolbarOptions.items[0].itemClicked({});
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      const gridRefreshSpy = spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      selectLowestPriceSuccessSubject.next({ payload: 123 });

      expect(selectLowestPriceSpy).toHaveBeenCalled();
      expect(gridRefreshSpy).toHaveBeenCalled();
      expect(priceSelectedCountSpy).toHaveBeenCalledWith(123);
    });
  });

  describe('Lowest Price Notifications', () => {
    it('should show when the distribuor price is the lowest', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: {
          lowestPrice: 100,
          distributors: [
            { distributorId: '1', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '2', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '3', distributorTotalPrice: 200, isPriceExists: true },
          ],
        },
        column: { dataField: '2' },
      });

      expect(result.visible).toEqual(true);
    });

    it('should show a translated tooltip', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      const translocoService = TestBed.inject(TranslocoService);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      translocoService.translate = jasmine.createSpy('translate').and.returnValue('translated-tooltip');

      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: {
          lowestPrice: 100,
          distributors: [
            { distributorId: '1', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '2', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '3', distributorTotalPrice: 200, isPriceExists: true },
          ],
        },
        column: { dataField: '1' },
      });

      expect(result.tooltip).toEqual('translated-tooltip');
    });

    it('should NOT show where the distributor price is NOT the lowest', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: {
          lowestPrice: 100,
          distributors: [
            { distributorId: '1', distributorTotalPrice: 150, isPriceExists: true },
            { distributorId: '2', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '3', distributorTotalPrice: 200, isPriceExists: true },
          ],
        },
        column: { dataField: '1' },
      });

      expect(result.visible).toEqual(false);
    });

    it('should NOT show when the distributor price does not exist', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: {
          lowestPrice: 100,
          distributors: [
            { distributorId: '1', distributorTotalPrice: 100, isPriceExists: false },
            { distributorId: '2', distributorTotalPrice: 100, isPriceExists: true },
            { distributorId: '3', distributorTotalPrice: 200, isPriceExists: true },
          ],
        },
        column: { dataField: '1' },
      });

      expect(result.visible).toEqual(false);
    });
  });

  describe('Selected Items Count', () => {
    it('should not display on intial load', () => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const spanSelectedPriceCount = fixture.debugElement.query(By.css('#selectedPriceCount'));
      expect(spanSelectedPriceCount).toBeNull();
    });

    it('should display when grid load with distributor price', () => {
      let pricingStatusComponent: PricingStatusComponent;
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      const translocoService = TestBed.inject(TranslocoService);

      distributorPricingFacade.correlationId$ = of('correlation-Id');
      spyOn(distributorPricingService, 'getPriceAvailableItemsCount')
        .withArgs('correlation-Id')
        .and.returnValue(of(10));

      translocoService.translate = jasmine.createSpy('translate').and.returnValue('translation');

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.priceSelectedCount$.next(1);
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);

      pricingStatusComponent.hidden.emit(true);
      fixture.detectChanges();

      const spanSelectedPriceCount = fixture.debugElement.query(By.css('#selectedPriceCount'))
        .nativeElement as HTMLSpanElement;
      expect(spanSelectedPriceCount.innerHTML).toEqual(' 1 translation 10 translation ');
    });

    it('should display updated values with price selected count change', () => {
      let pricingStatusComponent: PricingStatusComponent;
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      const translocoService = TestBed.inject(TranslocoService);

      distributorPricingFacade.correlationId$ = of('correlation-Id');
      spyOn(distributorPricingService, 'getPriceAvailableItemsCount')
        .withArgs('correlation-Id')
        .and.returnValue(of(10));

      translocoService.translate = jasmine.createSpy('translate').and.returnValue('translation');

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);

      pricingStatusComponent.hidden.emit(true);
      fixture.detectChanges();

      const spanSelectedPriceCount = fixture.debugElement.query(By.css('#selectedPriceCount'))
        .nativeElement as HTMLSpanElement;
      expect(spanSelectedPriceCount.innerHTML).toEqual(' 0 translation 10 translation ');

      component.priceSelectedCount$.next(1);
      fixture.detectChanges();

      expect(spanSelectedPriceCount.innerHTML).toEqual(' 1 translation 10 translation ');
    });
  });

  describe('groupItems', () => {
    it('should set configuration for "acceptedPriceTotal" and "budgetTotal" columns', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.summary.groupItems[0]).toEqual(
        jasmine.objectContaining({
          column: 'acceptedPrice',
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
        })
      );
      expect(mepGrid.gridOptions.summary.groupItems[1]).toEqual(
        jasmine.objectContaining({
          column: 'budget',
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
        })
      );
    });

    it('should set configuration for dynamic distributors columns', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.selectedDistributors$ = of([{ distributorId: '1' }] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.summary.groupItems).toContain(
        jasmine.objectContaining({
          column: '1',
          summaryType: 'distributorPricesSum',
          showInGroupFooter: false,
          alignByColumn: true,
        })
      );
    });

    it('should customize text for acceptedPriceTotal', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.groupItems[0].customizeText({ value: 2 });

      expect(result).toEqual('2.00');
    });

    it('should customize text for budgetTotal', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.groupItems[1].customizeText({ value: 2 });

      expect(result).toEqual('2.00');
    });

    it('should customize text for dynamic distributor column', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.selectedDistributors$ = of([{ distributorId: '1' }] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.groupItems[2].customizeText({ value: 2.1 });

      expect(result).toEqual('2.10');
    });
  });

  describe('totalItems', () => {
    it('should customize the text for the totals footer label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('Totals');
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      expect(mepGrid.gridOptions.summary.totalsLabelText).toEqual('Totals');
    });

    it('should set configuration for "acceptedPriceTotal" and "budgetTotal" columns', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.summary.totalItems[0]).toEqual(
        jasmine.objectContaining({
          column: 'acceptedPrice',
          summaryType: 'sum',
        })
      );
      expect(mepGrid.gridOptions.summary.totalItems[1]).toEqual(
        jasmine.objectContaining({
          column: 'budget',
          summaryType: 'sum',
        })
      );
    });

    it('should set configuration for dynamic distributors columns', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.selectedDistributors$ = of([{ distributorId: '1' }] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.summary.totalItems[2]).toEqual(
        jasmine.objectContaining({
          column: '1',
          summaryType: 'distributorPricesSum',
        })
      );
    });

    it('should customize text for acceptedPrice', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.totalItems[0].customizeText({ value: 2 });

      expect(result).toEqual('2.00');
    });

    it('should customize text for budget', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.totalItems[1].customizeText({ value: 2 });

      expect(result).toEqual('2.00');
    });

    it('should customize text for dynamic distributors columns', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.selectedDistributors$ = of([{ distributorId: '1' }] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.summary.totalItems[2].customizeText({ value: 2.2 });

      expect(result).toEqual('2.20');
    });
  });
});
