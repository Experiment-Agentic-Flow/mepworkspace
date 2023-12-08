import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule} from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of, EMPTY, Subject, ReplaySubject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingStatusComponent } from '../pricing-status/pricing-status.component';
import { PricingResultsComponent } from './pricing-results.component';
import { DxTooltipModule } from 'devextreme-angular';
import { defaultCustomButtonToolbarItem, MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';
import {
  AcceptDistributorPriceRequest,
  SelectedPriceItemsCountDetails,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';

class StubComponent {}

describe('PriceResultsComponent', () => {
  let component: PricingResultsComponent;
  let fixture: ComponentFixture<PricingResultsComponent>;
  let dataSourceMock;
  let dialogServiceStub: MepDialogService;
  let responseItems = [
    {
      acceptedPrice: 100.0,
      budget: 103.4,
      distributors: [
        {
          distributorId: 'id-1',
          distributorPrice: 0,
          distributorTotalPrice: 0,
          isPriceExists: false,
          isSelected: false,
          name: ' Distribuitor 1',
          uom: 0,
        },
        {
          distributorId: 'id-2',
          distributorPrice: 0,
          distributorTotalPrice: 0,
          isPriceExists: false,
          isSelected: false,
          name: ' Distribuitor 2',
          uom: 0,
        },
      ],
    },
    {
      acceptedPrice: 100.0,
      budget: 103.4,
      distributors: [
        {
          distributorId: 'id-1',
          distributorPrice: 0,
          distributorTotalPrice: 0,
          isPriceExists: false,
          isSelected: false,
          name: ' Distribuitor 1',
          uom: 0,
        },
        {
          distributorId: 'id-2',
          distributorPrice: 0,
          distributorTotalPrice: 0,
          isPriceExists: false,
          isSelected: false,
          name: ' Distribuitor 2',
          uom: 0,
        },
      ],
    },
  ];

  beforeEach(async () => {
    dataSourceMock = {
      reload() {},
      on() {},
      items() {},
    };

    dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      selectedDistributors$: of([]),
      pricingRequestId$: of(undefined),
      isApplyPricingSelectionsSuccess$: EMPTY,
      displayAlternatesItems$: of(false),
    });
    const stateServiceStub = MockService(StateService, {
      sessionToken$: EMPTY,
      startingBreadcrumb$: of([<any>{ path: 'route1' }]),
      isDistributorStockVisible$: of(false),
      isCurrencySymbolVisible$: EMPTY,
    });
    const distributorPricingService = MockService(DistributorPricingService, {
      getPricingResultsDataSource: () => {
        return <any>dataSourceMock;
      },
      acceptDistributorPrice: (acceptDistributorPriceRequest: AcceptDistributorPriceRequest) => EMPTY,
      clearAcceptedDistributorPrice: (id: string, isAlternate: boolean) => EMPTY,
      applyPricingSelections: (id: string) => EMPTY,
      getSelectedPriceItemsCount: (pricingRequestId: string) => EMPTY,
    });

    const routes: Routes = [
      {
        path: '',
        component: StubComponent,
      },
    ];

    const columnDefinitionsStub = MockService(PricingResultsGridColumnDefinition, {
      groupAlternate: {},
      itemDescription: {},
      size: {},
      priceQuantity: {},
      quantity: {},
      acceptedPrice: {},
      budget: {},
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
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
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: DistributorPricingService, useFactory: () => distributorPricingService },
        { provide: PricingResultsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        provideTranslocoLocale(),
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
      distributorPricingFacade.pricingRequestId$ = of('pricingRequest-Id');

      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'getPricingResultsDataSource')
        .withArgs({ pricingRequestId: 'pricingRequest-Id', authorizationToken: 'access-token' })
        .and.callFake(() => dataSourceMock);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(dataSourceMock);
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
          id: 'selectLowestPriceButton',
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

    it('should render the datasource updates when the datasource has changes', () => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      let changedCallback;
      const dataSourceMock = {
        reload() {},
        on: jasmine
          .createSpy('on')
          .withArgs('changed', jasmine.anything())
          .and.callFake((_, callback) => {
            changedCallback = callback;
          }),
        items: jasmine.createSpy('items').and.returnValue([]),
      };
      const pricingServiceStub = TestBed.inject(DistributorPricingService);
      pricingServiceStub.getPricingResultsDataSource = () => {
        return <any>dataSourceMock;
      };

      const testFixture = TestBed.createComponent(PricingResultsComponent);
      const testComponent = testFixture.componentInstance;
      testComponent.pricingRequestId$ = of('pricingRequest-id');

      testFixture.detectChanges();
      testComponent.mepGrid.dxGrid = <any>{ instance: { endUpdate: jasmine.createSpy('endUpdate') } };

      // Act
      changedCallback();

      expect(testComponent.mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
    });
  });

  describe('Distributor Pricing', () => {
    [null, responseItems].forEach((responseItems) => {
      it('should show a dialog for no distributor pricing found', () => {
        dialogServiceStub = TestBed.inject(MepDialogService);
        const stateService = TestBed.inject(StateService);
        stateService.sessionToken$ = of(<any>{});

        let changedCallback;
        const dataSourceMock = {
          reload() {},
          on: jasmine
            .createSpy('on')
            .withArgs('changed', jasmine.anything())
            .and.callFake((_, callback) => {
              changedCallback = callback;
            }),
          items: jasmine.createSpy('items').and.returnValue([
            {
              acceptedPrice: 100.0,
              budget: 103.4,
              items: responseItems,
              distributors: [
                {
                  distributorId: 'id-1',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 1',
                  uom: 0,
                },
                {
                  distributorId: 'id-2',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 2',
                  uom: 0,
                },
                {
                  distributorId: 'id-3',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 3',
                  uom: 0,
                },
              ],
            },
            {
              acceptedPrice: 100.0,
              budget: 103.4,
              items: responseItems,
              distributors: [
                {
                  distributorId: 'id-1',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 1',
                  uom: 0,
                },
                {
                  distributorId: 'id-2',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 2',
                  uom: 0,
                },
                {
                  distributorId: 'id-3',
                  distributorPrice: 0,
                  distributorTotalPrice: 0,
                  isPriceExists: false,
                  isSelected: false,
                  name: ' Distribuitor 3',
                  uom: 0,
                },
              ],
            },
          ]),
        };
        const pricingServiceStub = TestBed.inject(DistributorPricingService);
        pricingServiceStub.getPricingResultsDataSource = () => {
          return <any>dataSourceMock;
        };

        const testFixture = TestBed.createComponent(PricingResultsComponent);
        const testComponent = testFixture.componentInstance;
        testComponent.pricingRequestId$ = of('pricingRequest-id');
        testComponent.shouldCheckItemPrices = true;
        spyOn(dialogServiceStub, 'customDialog').and.returnValue({
          afterClosed$: of(false),
        });

        testFixture.detectChanges();
        testComponent.mepGrid.dxGrid = <any>{ instance: { endUpdate: jasmine.createSpy('endUpdate') } };

        // Act
        changedCallback();

        // Assert
        expect(dialogServiceStub.customDialog).toHaveBeenCalledWith({
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: '400px',
          title: `distributorPricing.priceResultsPage.noDistributorPricingFound`,
          primaryButtonText: `distributorPricing.priceResultsPage.ok`,
        } as MEPDialogOptions);
      });
    });

    it('should not show a dialog when distributor pricing is found', () => {
      dialogServiceStub = TestBed.inject(MepDialogService);
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      let changedCallback;
      const dataSourceMock = {
        reload() {},
        on: jasmine
          .createSpy('on')
          .withArgs('changed', jasmine.anything())
          .and.callFake((_, callback) => {
            changedCallback = callback;
          }),
        items: jasmine.createSpy('items').and.returnValue([
          {
            acceptedPrice: 100.0,
            budget: 103.4,
            distributors: [
              {
                distributorId: 'id-1',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 1',
                uom: 0,
              },
              {
                distributorId: 'id-2',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 2',
                uom: 0,
              },
              {
                distributorId: 'id-3',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 3',
                uom: 0,
              },
            ],
          },
          {
            acceptedPrice: 100.0,
            budget: 103.4,
            distributors: [
              {
                distributorId: 'id-1',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 1',
                uom: 0,
              },
              {
                distributorId: 'id-2',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 2',
                uom: 0,
              },
              {
                distributorId: 'id-3',
                distributorPrice: 200.0,
                distributorTotalPrice: 300.0,
                isPriceExists: true,
                isSelected: false,
                name: ' Distribuitor 3',
                uom: 0,
              },
            ],
          },
        ]),
      };
      const pricingServiceStub = TestBed.inject(DistributorPricingService);
      pricingServiceStub.getPricingResultsDataSource = () => {
        return <any>dataSourceMock;
      };

      const testFixture = TestBed.createComponent(PricingResultsComponent);
      const testComponent = testFixture.componentInstance;
      testComponent.pricingRequestId$ = of('pricingRequest-id');
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(false),
      });

      testFixture.detectChanges();
      testComponent.mepGrid.dxGrid = <any>{ instance: { endUpdate: jasmine.createSpy('endUpdate') } };

      // Act
      changedCallback();

      // Assert
      expect(dialogServiceStub.customDialog).not.toHaveBeenCalled();
    });

    it('should navigate to initial route when dialog is closed', () => {
      dialogServiceStub = TestBed.inject(MepDialogService);
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      let changedCallback;
      const dataSourceMock = {
        reload() {},
        on: jasmine
          .createSpy('on')
          .withArgs('changed', jasmine.anything())
          .and.callFake((_, callback) => {
            changedCallback = callback;
          }),
        items: jasmine.createSpy('items').and.returnValue([]),
      };
      const pricingServiceStub = TestBed.inject(DistributorPricingService);
      pricingServiceStub.getPricingResultsDataSource = () => {
        return <any>dataSourceMock;
      };

      const testFixture = TestBed.createComponent(PricingResultsComponent);
      const testComponent = testFixture.componentInstance;
      testComponent.pricingRequestId$ = of('pricingRequest-id');
      testComponent.shouldCheckItemPrices = true;
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      testFixture.detectChanges();
      testComponent.mepGrid.dxGrid = <any>{ instance: { endUpdate: jasmine.createSpy('endUpdate') } };

      // Act
      changedCallback();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(['route1']);
    });
  });

  describe('Pricing Status Component', () => {
    let pricingStatusComponent: PricingStatusComponent;
    let dataSource;
    beforeEach(() => {
      dataSource = {
        reload: jasmine.createSpy('reload'),
        on() {},
      };

      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.gridOptions.dataSource = <any>dataSource;
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            beginUpdate: jasmine.createSpy('beginUpdate'),
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);
    });

    it('should NOT refresh the grid when the pricing status closes with failure', () => {
      pricingStatusComponent.hidden.emit({ isSuccess: false, isPartialSuccess: false, isFinal: true });
      fixture.detectChanges();

      expect(dataSource.reload).not.toHaveBeenCalled();
    });

    it('should refresh grid when the pricing status closes with success', () => {
      pricingStatusComponent.hidden.emit({ isSuccess: true, isPartialSuccess: false, isFinal: true });
      fixture.detectChanges();

      expect(dataSource.reload).toHaveBeenCalled();
    });

    it('should reactivate the grid spinner when status closes with success', () => {
      component.isGridLoadPanelDisabled = true;

      pricingStatusComponent.hidden.emit({ isSuccess: true, isPartialSuccess: false, isFinal: true });
      fixture.detectChanges();

      expect(component.isGridLoadPanelDisabled).toEqual(false);
    });
  });

  describe('onCellClicked', () => {
    let distributorPricingService: DistributorPricingService;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;

      component.pricingRequestId$ = of('pricingRequest-id');
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      const pricingService = TestBed.inject(DistributorPricingService);
      pricingService.getPricingResultsDataSource = jasmine
        .createSpy('getPricingResultsDataSource')
        .and.returnValue(dataSourceMock);

      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            beginUpdate() {},
            refresh() {},
          },
        },
      };

      const acceptDistributorPriceRequest = {
        id: 'id',
        distributorId: 'distributorId',
        isAlternate: false,
      } as AcceptDistributorPriceRequest;

      distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'acceptDistributorPrice')
        .withArgs(acceptDistributorPriceRequest)
        .and.returnValue(of(<any>{}));

      spyOn(distributorPricingService, 'clearAcceptedDistributorPrice')
        .withArgs('id', false)
        .and.returnValue(of(<any>{}));
    });

    [
      { isAlternate: false, id: '12345' },
      { isAlternate: true, id: '5678' },
    ].forEach((testData) => {
      it('should set selected distributor price as accepted price and refresh the grid', () => {
        const stateService = TestBed.inject(StateService);
        stateService.sessionToken$ = of(<any>{});

        const dataSourceMock = {
          reload: jasmine.createSpy('reload'),
          on() {},
        };
        const pricingServiceStub = TestBed.inject(DistributorPricingService);
        pricingServiceStub.getPricingResultsDataSource = (x) => {
          return <any>dataSourceMock;
        };
        pricingServiceStub.acceptDistributorPrice = jasmine.createSpy('acceptDistributorPrice').and.callFake(() => {
          return of(true);
        });

        const testFixture = TestBed.createComponent(PricingResultsComponent);
        const testComponent = testFixture.componentInstance;
        testComponent.pricingRequestId$ = of('pricingRequest-id');

        testFixture.detectChanges();

        testComponent.onCellClicked({
          rowType: 'data',
          key: '12345',
          column: { dataField: '6789' } as any,
          data: {
            distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }],
            isAlternate: testData.isAlternate,
            parentId: '5678',
          },
        } as any);

        const acceptDistributorPriceRequest = {
          id: testData.id,
          distributorId: '6789',
          isAlternate: testData.isAlternate,
        } as AcceptDistributorPriceRequest;

        expect(pricingServiceStub.acceptDistributorPrice).toHaveBeenCalledWith(acceptDistributorPriceRequest);
        expect(dataSourceMock.reload).toHaveBeenCalled();
      });
    });

    it('should NOT set selected distributor price if the grid is refreshing', () => {
      component.isGridRefreshing = true;
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should NOT set selected distributor price if price not exists', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: false }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should NOT set selected distributor price if we clicked on a non data row', () => {
      component.onCellClicked({
        rowType: 'heading',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('should NOT set selected distributor price if it is not a distributor price column', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: 'acceptedprice' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    [
      { isAlternate: false, id: '12345' },
      { isAlternate: true, id: '3452' },
    ].forEach((testData) => {
      it('should clear selected distributor price and refresh the grid if the distributor was already selected', () => {
        const stateService = TestBed.inject(StateService);
        stateService.sessionToken$ = of(<any>{});

        const dataSourceMock = {
          reload: jasmine.createSpy('reload'),
          on() {},
        };
        const pricingServiceStub = TestBed.inject(DistributorPricingService);
        pricingServiceStub.getPricingResultsDataSource = (x) => {
          return <any>dataSourceMock;
        };
        pricingServiceStub.clearAcceptedDistributorPrice = jasmine
          .createSpy('clearAcceptedDistributorPrice')
          .and.callFake(() => {
            return of(true);
          });

        const testFixture = TestBed.createComponent(PricingResultsComponent);
        const testComponent = testFixture.componentInstance;
        testComponent.pricingRequestId$ = of('pricingRequest-id');

        testFixture.detectChanges();

        testComponent.onCellClicked({
          rowType: 'data',
          key: '12345',
          column: { dataField: '6789' } as any,
          data: {
            distributors: [{ distributorId: '6789', isSelected: true, isPriceExists: true }],
            isAlternate: testData.isAlternate,
            parentId: '3452',
          },
        } as any);

        expect(pricingServiceStub.clearAcceptedDistributorPrice).toHaveBeenCalledWith(
          testData.id,
          testData.isAlternate
        );
        expect(dataSourceMock.reload).toHaveBeenCalled();
      });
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
  });

  describe('Select Lowest Price', () => {
    let distributorPricingFacade: DistributorPricingFacade;
    let isSelectLowestPriceSuccessSubject;
    let fixture: ComponentFixture<PricingResultsComponent>;
    let component: PricingResultsComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      isSelectLowestPriceSuccessSubject = new ReplaySubject();
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      const dataSourceMock = {
        reload: jasmine.createSpy('reload'),
        on() {},
      };
      const pricingService = TestBed.inject(DistributorPricingService);
      pricingService.getPricingResultsDataSource = () => {
        return <any>dataSourceMock;
      };

      distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      spyOn(distributorPricingFacade, 'selectLowestPrice');
      distributorPricingFacade.isSelectLowestPriceSuccess$ = <any>isSelectLowestPriceSuccessSubject.asObservable();
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.gridOptions.dataSource = <any>dataSourceMock;

      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            beginUpdate() {},
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should not select lowest price when operation is in progress', () => {
      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();
      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(distributorPricingFacade.selectLowestPrice).toHaveBeenCalledTimes(1);
    });

    it('should refresh grid after select lowest price success', () => {
      isSelectLowestPriceSuccessSubject.next(<any>{});

      const distributorPricingFacadeStub = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacadeStub.isSelectLowestPriceSuccess$ = <any>isSelectLowestPriceSuccessSubject.asObservable();

      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{});

      const dataSourceMock = {
        reload: jasmine.createSpy('reload'),
        on() {},
      };
      const pricingServiceStub = TestBed.inject(DistributorPricingService);
      pricingServiceStub.getPricingResultsDataSource = () => {
        return <any>dataSourceMock;
      };
      pricingServiceStub.clearAcceptedDistributorPrice = jasmine
        .createSpy('clearAcceptedDistributorPrice')
        .and.callFake(() => {
          return of(true);
        });

      const testFixture = TestBed.createComponent(PricingResultsComponent);
      const testComponent = testFixture.componentInstance;
      testComponent.pricingRequestId$ = of('pricingRequest-id');
      testFixture.detectChanges();

      mepGrid = testFixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});

      expect(dataSourceMock.reload).toHaveBeenCalled();
    });

    it('should set selected and total available price items count after select lowest price success', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'getSelectedPriceItemsCount').and.returnValue(
        of(<SelectedPriceItemsCountDetails>{ availablePriceItemsCount: 0, selectedPriceItemsCount: 0 })
      );
      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      isSelectLowestPriceSuccessSubject.next({});

      expect(distributorPricingService.getSelectedPriceItemsCount).toHaveBeenCalled();
    });

    describe('Selected price items count', () => {
      it('should not show the count details if available price items is zero', () => {
        const spanSeletedPriceItemsCount = fixture.debugElement.query(By.css('#selectedPriceCount'));

        expect(spanSeletedPriceItemsCount).toBeNull();
      });

      it('should show the count details after select lower price success', () => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('translation');
        const distributorPricingService = TestBed.inject(DistributorPricingService);
        spyOn(distributorPricingService, 'getSelectedPriceItemsCount').and.callFake(() => {
          return of(<SelectedPriceItemsCountDetails>{ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });
        });
        mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
        fixture.detectChanges();

        isSelectLowestPriceSuccessSubject.next({});
        fixture.detectChanges();

        const spanSeletedPriceItemsCount = fixture.debugElement.query(By.css('#selectedPriceCount'))
          .nativeElement as HTMLSpanElement;
        expect(spanSeletedPriceItemsCount.innerText).toEqual('1 translation 3 translation ');
      });
    });

    describe('Apply Selections', () => {
      const selectedPriceItemsCountSubject = new Subject<SelectedPriceItemsCountDetails>();
      beforeEach(() => {
        const distributorPricingService = TestBed.inject(DistributorPricingService);
        spyOn(distributorPricingService, 'getSelectedPriceItemsCount').and.returnValue(
          selectedPriceItemsCountSubject.asObservable()
        );
        mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
        fixture.detectChanges();

        isSelectLowestPriceSuccessSubject.next({});
        fixture.detectChanges();
      });

      it('should disable apply selections button if no price items selected', () => {
        selectedPriceItemsCountSubject.next({ availablePriceItemsCount: 3, selectedPriceItemsCount: 0 });
        fixture.detectChanges();

        const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
          .nativeElement as HTMLButtonElement;
        expect(btnApplySelections.disabled).toBeTruthy();
      });

      it('should enable apply selections button if no price items selected', () => {
        selectedPriceItemsCountSubject.next({ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });
        fixture.detectChanges();

        const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
          .nativeElement as HTMLButtonElement;
        expect(btnApplySelections.disabled).toBeFalsy();
      });

      it('should apply selected price items on button click', () => {
        spyOn(distributorPricingFacade, 'applyPricingSelections');
        selectedPriceItemsCountSubject.next({ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });
        fixture.detectChanges();

        const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
          .nativeElement as HTMLButtonElement;
        btnApplySelections.click();

        expect(distributorPricingFacade.applyPricingSelections).toHaveBeenCalled();
      });

      it('should navigate initial route when apply pricing selections got success', () => {
        const router = TestBed.inject(Router);
        spyOn(router, 'navigate');
        distributorPricingFacade.isApplyPricingSelectionsSuccess$ = of(<any>{});
        selectedPriceItemsCountSubject.next({ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });
        fixture.detectChanges();

        const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
          .nativeElement as HTMLButtonElement;
        btnApplySelections.click();

        expect(router.navigate).toHaveBeenCalledWith(['route1']);
      });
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
        })
      );
      expect(mepGrid.gridOptions.summary.groupItems[1]).toEqual(
        jasmine.objectContaining({
          column: 'budget',
          summaryType: 'sum',
          showInGroupFooter: false,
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
