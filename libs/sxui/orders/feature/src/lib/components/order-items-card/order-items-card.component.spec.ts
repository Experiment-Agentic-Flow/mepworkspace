import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { MockComponent, MockService } from "ng-mocks";
import { EMPTY, of, Subject } from "rxjs";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { provideTranslocoLocale, TranslocoLocaleModule } from "@jsverse/transloco-locale";
import {
  ErpSync,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  Paginated,
  PhaseTypeEnum,
  ProgressStatusEnum
} from "@hcworkspace/sxui/orders/model";
import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardComponent } from "./order-items-card.component";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";
import { OrderService, OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { By } from "@angular/platform-browser";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService
} from "@hcworkspace/shared/user-interface/mep-dialog";
import { MepAuthenticateFacade, SessionToken } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { MEPGridComponent } from "@hcworkspace/shared/user-interface/mep-grid";
import { ChipComponent } from "@hcworkspace/shared/user-interface/mep-chips";
import { DxDataGridModule, DxRadioGroupModule, DxTooltipComponent } from "devextreme-angular";
import { OrderItemsCardGridColumnDefinitions } from "./configuration/order-items-card-grid-column-definition";
import { MatMenu, MatMenuItem, MatMenuModule } from "@angular/material/menu";
import { StepperComponent } from "../stepper/stepper.component";
import { AddressDetailsComponent } from "../address-details/address-details.component";

describe('OrderItemsCardComponent', () => {
    let component: OrderItemsCardComponent;
    let fixture: ComponentFixture<OrderItemsCardComponent>;
    let mockOrder: OrderResponse;
    let mockAddress: CivicAddress;
    let mockErp: ErpSync;
    let mockOrderLines: Paginated<OrderLineResponse>;
    let mockOrderLine: Paginated<OrderLineResponse>;

    beforeEach(async () => {

        mockAddress = {
            address1: 'address-1',
            address2: 'address-2',
            stateProvince: 'state',
            city: 'city',
            postalCode: 'postalCode',
            country: 'country',
        } as CivicAddress;

        mockErp = {
            status: {value: ProgressStatusEnum.Completed},
            vendorCode: 'vendorCode',
            glCode: 'glCode',
            erpJobCode: 'erpJobCode',
            syncDateTime: new Date('2023-03-20T06:29:18.247Z'),
        } as ErpSync;

        mockOrder = {
            accountNumber: 'account-no-1',
            billing: mockAddress,
            bomName: 'bom-name-1',
            contactEmails: ['contact-email-1'],
            erpSync: mockErp,
            id: 'id-1',
            internalNotes: 'internal-notes-1',
            isDigital: false,
            isEmailToSupplier: false,
            projectName: 'project-name-1',
            projectId: 'project-id-1',
            number: 'purchase-order-no-1',
            requiredByDate: new Date(),
            delivery: mockAddress,
            status: {value: OrderStatusEnum.Submitted},
            supplierId: 'supplier-id',
            supplierName: 'supplier-name-1',
            totalCost: 1000,
            totalQuantity: 10,
            lastModified: new Date(),
        } as OrderResponse;

        mockOrderLines = {
            items: [
                {
                    bomLineId: 'bom-line-id-1',
                    catalogNumber: 'catalog-number-1',
                    componentId: 'component-id-1',
                    catalog: "catalog-1",
                    componentName: 'componentName-1',
                    id: 'id-1',
                    manufacturerName: 'manufacturer-1',
                    orderId: 'order-id-1',
                    size: 'size-1',
                    isDeleted: false,
                    requestPricing: {
                        currency: 'USD',
                        unitPrice: 10,
                        uomQuantity: 1,
                        quantity: 10,
                        totalPrice: 100
                    }
                },
                {
                    bomLineId: 'bom-line-id-2',
                    catalogNumber: 'catalog-number-2',
                    catalog: "catalog-1",
                    componentId: 'component-id-2',
                    componentName: 'compnentName-2',
                    id: 'id-2',
                    manufacturerName: 'manufacturer-name-2',
                    orderId: 'order-id-2',
                    size: 'size-2',
                    isDeleted: true,
                    requestPricing: {
                        currency: 'USD',
                        unitPrice: 10,
                        uomQuantity: 1,
                        quantity: 10,
                        totalPrice: 100
                    }
                },
            ],
            totalItems: 2,
            totalPages: 1,
            itemCount: 2,
        } as Paginated<OrderLineResponse>;

        mockOrderLine = {
            items: [
                {
                    bomLineId: 'bom-line-id-1',
                    catalogNumber: 'catalog-number-1',
                    catalog: "catalog-1",
                    componentId: 'component-id-1',
                    componentName: 'componentName-1',
                    id: 'id-1',
                    manufacturerName: 'manufacturer-1',
                    orderId: 'order-id-1',
                    size: 'size-1',
                    costCode: 'cost-code-test',
                    isDeleted: false,
                    requestPricing: {
                        currency: 'USD',
                        unitPrice: 10,
                        uomQuantity: 1,
                        quantity: 10,
                        totalPrice: 100
                    }
                },
            ],
            totalItems: 1,
            totalPages: 1,
            itemCount: 1,
        } as Paginated<OrderLineResponse>;

        const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
            isTranslationLoaded$: of(true),
        });

        const ordersFacadeStub = MockService(OrdersFacade, {
            orderLines$: EMPTY,
            order$: EMPTY,
            isSyncOrderSuccess$: EMPTY,
            isSyncOrderFailure$: EMPTY,
            activeOrderLines$: EMPTY,
            deleteOrderLine: () => {
            },
            orderLineQuantityUpdated: () => {
            },
            syncOrder: () => {
            },
            saveOrder: () => {
            },
            orderSelected: () => {
            },
            setOrderLinesResolution: () => {
            },
        });

        const mockGridOptions = () => ({
            height: '500px',
            editing: {},
            columns: [{}] as any,
            dataSource: [],
        });

        const gridConfigFactoryStub = MockService(OrderItemsCardGridConfig, {
            getGridOptions: () => mockGridOptions(),
        });

        const dialogServiceStub = MockService(MepDialogService, {
            customDialog: () => ({afterClosed$: EMPTY}),
        });

        const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
            sessionToken$: EMPTY,
        });

        const stateServiceStub = MockService(StateService, {
            isSendToERPEnabled$: EMPTY,
        });

        const orderServiceStub = MockService(OrderService, {
            getOrderLinesByOrderId: () => EMPTY,
        });

        const gridColumnDefinitionsStub = MockService(OrderItemsCardGridColumnDefinitions, {
            manufacturerName: {
                dataField: 'manufacturerName',
            },
            partNumber: {
                dataField: 'partNumber',
            },
            componentName: {
                dataField: 'componentName',
            },
            size: {
                dataField: 'size',
            },
            costCode: {
                dataField: 'costCode',
            },
            quantity: {
                dataField: 'quantity',
            },
            uomQuantity: {
                dataField: 'uomQuantity',
            },
            unitPrice: {
                dataField: 'unitPrice',
            },
            totalPrice: {
                dataField: 'totalPrice',
            }
        });

        await TestBed.configureTestingModule({
            declarations: [
                OrderItemsCardComponent,
                MockComponent(MEPGridComponent),
                MockComponent(ChipComponent),
                MockComponent(DxTooltipComponent),
                MockComponent(StepperComponent),
                MockComponent(AddressDetailsComponent),
            ],
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: {en: {}},
                    translocoConfig: {
                        availableLangs: ['en'],
                        defaultLang: 'en',
                    }
                }),
                TranslocoLocaleModule,
                DxDataGridModule,
                MatMenu,
                MatMenuItem,
                MatMenuModule,
                DxRadioGroupModule
            ],
            providers: [
                {provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub},
                provideTranslocoLocale(),
                {provide: OrderItemsCardGridConfig, useFactory: () => gridConfigFactoryStub},
                {provide: OrdersFacade, useFactory: () => ordersFacadeStub},
                {provide: OrderService, useFactory: () => orderServiceStub},
                {provide: MepDialogService, useFactory: () => dialogServiceStub},
                {provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub},
                {provide: StateService, useFactory: () => stateServiceStub},
                {provide: OrderItemsCardGridColumnDefinitions, useFactory: () => gridColumnDefinitionsStub},
        provideZoneChangeDetection()
      ],
        }).compileComponents();

        fixture = TestBed.createComponent(OrderItemsCardComponent);
        component = fixture.componentInstance;
        component.order = mockOrder;
        component.orderLines = mockOrderLine.items;
        spyOn(component, 'setupColumnPickerHeight');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should setup steps', () => {
        component.ngOnChanges();
        component.orderLines = mockOrderLines.items;
        const steps = [
          {
            active: true,
            num: 1,
            text: 'orders.orderItems.orderTitle (1)',
            splitter: true
          },
          {
            active: false,
            num: 2,
            text: 'orders.orderItems.addressDetails',
          }
        ];
      expect(component.steps).toEqual(steps);
    });

    it('should handle step change', () => {
        component.orderLines = mockOrderLines.items;
        component.onStepChange(2);
        expect(component.orderItemsActive).toBeFalse();
    });

    it('should call setupGridOptions and setupDatasource', () => {
        const setupGridOptionsSpy = spyOn(component, 'setupGridOptions');
        const setupDatasourceSpy = spyOn(component, 'setupDatasource')

        component.ngOnInit();

        expect(setupGridOptionsSpy).toHaveBeenCalled();
        expect(setupDatasourceSpy).toHaveBeenCalled();
    });

    it('should emit saveOrderBtnClick on saveBtnClicked', () => {
      component.saveOrderBtnClick.emit = jasmine.createSpy('emit');
      component.saveBtnClicked();

      expect(component.saveOrderBtnClick.emit).toHaveBeenCalled();
    });

    it('should emit synOrderButtonClicked on syncOrderEvent', () => {
        component.synOrderButtonClicked.emit = jasmine.createSpy('emit');
        component.syncOrderEvent();

        expect(component.synOrderButtonClicked.emit).toHaveBeenCalled();
    });

    it('should setupGridOptions and setupDatasource', () => {
        component.ngOnInit();

        expect(component.gridOptions.dataSource).toEqual(mockOrderLine.items);
        expect(component.gridOptions.wordWrapEnabled).toBeTrue();
        expect(component.gridOptions.remoteOperations).toBeFalse();
        expect(component.gridOptions.allowColumnResizing).toBeTrue();
        expect(component.gridOptions.allowColumnReordering).toBeFalse();
        expect(component.gridOptions.rowAlternationEnabled).toBeFalse();
        expect(component.gridOptions.showBorders).toBeTrue();
        expect(component.gridOptions.showColumnLines).toBeTrue();
        expect(component.gridOptions.columnAutoWidth).toBeTrue();
        expect(component.gridOptions.editing.allowUpdating).toBeTrue();
        expect(component.gridOptions.toolbarOptions.visible).toBeTrue();
        expect(component.gridOptions.toolbarOptions.showColumnPicker).toBeTrue();
    });

    ['', null].forEach((costCodeValue) => {
        it('should show warning notification if user has right to sync order and order item costCode value is empty', () => {
            const columnDefinition = TestBed.inject(OrderItemsCardGridColumnDefinitions);
            columnDefinition.costCode.dataField = 'costCode';

            const stateService = TestBed.inject(StateService);
            stateService.isSendToERPEnabled$ = of(true);

            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.orderLines$ = of(mockOrderLines);

            fixture.detectChanges();

            const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent))
                .componentInstance as MEPGridComponent;
            component.syncToERPButtonEnabled = true;
            component.isSendToERPEnabled = true;

            const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
                data: {[`${columnDefinition.costCode.dataField}`]: costCodeValue},
                column: {dataField: columnDefinition.costCode.dataField},
            });

            expect(result.visible).toEqual(true);
        });
    });

    it('should hide warning notification if user has right to sync order and order item costCode value is not empty', () => {
        const columnDefinition = TestBed.inject(OrderItemsCardGridColumnDefinitions);
        columnDefinition.costCode.dataField = 'costCode';

        const stateService = TestBed.inject(StateService);
        stateService.isSendToERPEnabled$ = of(true);

        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(mockOrderLines);

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
        component.syncToERPButtonEnabled = true;
        component.isSendToERPEnabled = true;

        const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
            data: {[`${columnDefinition.costCode.dataField}`]: '123'},
            column: {dataField: columnDefinition.costCode.dataField},
        });

        expect(result.visible).toEqual(false);
    });

    it('should hide warning notification if user doesn t have right to sync order', () => {
        const columnDefinition = TestBed.inject(OrderItemsCardGridColumnDefinitions);
        columnDefinition.costCode.dataField = 'costCode';

        const stateService = TestBed.inject(StateService);
        stateService.isSendToERPEnabled$ = of(false);

        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(mockOrderLines);

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
        component.syncToERPButtonEnabled = false;
        component.isSendToERPEnabled = true;

        const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
            data: '',
            column: {dataField: columnDefinition.costCode.dataField},
        });

        expect(result).toEqual(undefined);
    });


    describe('CostCode Changed', () => {
        it('should populate the orderLines with the castCode value from cell', () => {
            const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            const rowUpdateArgs = <any>{
                newData: {costCode: 'costCodeValue', requestPricing: {}},
                oldData: {
                    id: 'id-1',
                    unitPrice: 100,
                    uom: 1,
                    requestPricing: {quantity: 1},
                },
            };
            component.orderLines = mockOrderLines.items;

            mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);

            expect(component.orderLines[0].costCode).toEqual('costCodeValue');
        });
    });

    describe('Preventing focus loss after cell editing', () => {
        let mepGrid: MEPGridComponent;
        let event: any;

        beforeEach(() => {

            fixture.detectChanges();

            event = <any>{
                rowIndex: 1,
                column: {
                    allowEditing: true,
                },
                columnIndex: 1,
            };
            mepGrid = (<any>{
                dxGrid: {
                    instance: {
                        beginUpdate: () => {
                        },
                        endUpdate: () => {
                        },
                        columnOption: (id: string, optionName: string, optionValue: string) => {
                        },
                        getCellElement: jasmine.createSpy('getCellElement').and.returnValue(HTMLElement),
                        focus: jasmine.createSpy('focus'),
                    },
                },
            }) as MEPGridComponent;
            component.setGridInitialization = mepGrid;
        });

        it('should focus the selected cell after clicking it', () => {
            const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

            grid.gridOptions.onCellClick(event);

            expect(mepGrid.dxGrid.instance.focus).toHaveBeenCalled();
        });

        [
            {rowIndex: -1, column: {allowEditing: true}, columnIndex: 1} as any,
            {rowIndex: -1, column: {allowEditing: false}, columnIndex: 1} as any,
        ].forEach((event) => {
            it('should not focus when there is not selected row in the grid', () => {
                const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

                grid.gridOptions.onCellClick(event);

                expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
                expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
            });
        });

        it('should not focus when it is not an editable cell', () => {
            event.rowIndex = 1;
            event.column.allowEditing = false;
            event.columnIndex = 1;

            const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            grid.gridOptions.onCellClick(event);

            expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
            expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
        });

        it('should not focus when it is clicked outside the grid', () => {
            event.rowIndex = null;
            event.column.allowEditing = null;
            event.columnIndex = null;

            const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            grid.gridOptions.onCellClick(event);

            expect(mepGrid.dxGrid.instance.focus).not.toHaveBeenCalled();
            expect(mepGrid.dxGrid.instance.getCellElement).not.toHaveBeenCalled();
        });
    });

    it('should initializeERPStatus', () => {
        let mepGrid: MEPGridComponent;
        mepGrid = (<any>{
            dxGrid: {
                instance: {
                    beginUpdate: () => {
                    },
                    endUpdate: () => {
                    },
                    columnOption: (id: string, optionName: string, optionValue: string) => {
                    },
                    getCellElement: jasmine.createSpy('getCellElement').and.returnValue(HTMLElement),
                    focus: jasmine.createSpy('focus'),
                },
            },
        }) as MEPGridComponent;
        component.setGridInitialization = mepGrid;
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(mockOrder);
        const initializeERPStatusSpy = spyOn(component, 'initializeERPStatus');

        component.ngOnInit();
        component.isGridInitialized$.next(true);

        expect(initializeERPStatusSpy).toHaveBeenCalledWith(component.order);
    });

    describe('onCellPrepared', () => {
        it('should set the id of input for costCode', () => {
            const columnName = 'costCode';
            const fakeElement = <any>{
                column: {name: columnName},
                cellElement: {
                    querySelector: () => {
                    },
                    querySelectorAll: () => {
                    },
                },
            };
            const inputElement = {id: '', name: 'test-input'};

            fakeElement.cellElement.querySelector = () => inputElement;
            component.gridOptions.onCellPrepared(fakeElement);

            let expectedResponse = `input${columnName.charAt(0).toUpperCase() + columnName.slice(1)}`;
            expect(inputElement.id).toEqual(expectedResponse);
        });
    });


    describe('Cell editing changed event', () => {
        it('should emit an event to notify a cell is editing when a cell edit starts', () => {
            component.editingChanged.emit = jasmine.createSpy('emit');

            const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            mepGrid.gridOptions.onEditingStart({} as any);

            expect(component.editingChanged.emit).toHaveBeenCalledWith(true);
        });

        it('should emit an event to notify a cell is no longer being edited when editing is cancelled', () => {
            component.editingChanged.emit = jasmine.createSpy('emit');

            const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            mepGrid.gridOptions.onEditCanceled({} as any);

            expect(component.editingChanged.emit).toHaveBeenCalledWith(false);
        });

        it('should emit an event to notify a cell is no longer being edited when editing is complete', () => {
            component.editingChanged.emit = jasmine.createSpy('emit');

            const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
            mepGrid.gridOptions.onRowUpdated({} as any);

            expect(component.editingChanged.emit).toHaveBeenCalledWith(false);
        });
    });

    describe('Sync Order Event', () => {
        it('should call the syncOrderEvent when the ErpSync button was clicked', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);

            mockOrder.erpSync.status = {value: ProgressStatusEnum.Pending};
            ordersFacade.order$ = of(mockOrder);

            const fixture = TestBed.createComponent(OrderItemsCardComponent);
            component = fixture.componentInstance;
            component.syncToERPButtonEnabled = false;
            component.isSendToERPEnabled = true;

            fixture.detectChanges();
            spyOn(component, 'syncOrderEvent').and.callThrough();

            const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP'));
            btnSyncToERP.triggerEventHandler('click', null);

            expect(component.syncOrderEvent).toHaveBeenCalled();
        });

        it('should set the synOrderButtonClicked to true when was emit syncOrderEvent', () => {
            const synOrderButtonClickedSpy = spyOn(component.synOrderButtonClicked, 'emit');
            component.syncOrderEvent();

            expect(synOrderButtonClickedSpy).toHaveBeenCalledWith();
        });
    });

    describe('Sync to ERP button', () => {
        it('should be visible when isSendToERPEnabled is true', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);

            mockOrder.erpSync.status = {value: ProgressStatusEnum.Pending};
            ordersFacade.order$ = of(mockOrder);

            const translocoService = TestBed.inject(TranslocoService);
            translocoService.translate = jasmine
                .createSpy('translate')
                .and.returnValue('')
                .withArgs('orders.orderItems.sendToERP', undefined, 'en')
                .and.returnValue('translated-label');

            const fixture = TestBed.createComponent(OrderItemsCardComponent);
            component = fixture.componentInstance;
            component.isSendToERPEnabled = true;
            fixture.detectChanges();

            const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
            expect(btnSyncToERP.textContent).toContain('translated-label');
        });

        it('should not be visible when isSendToERPEnabled is false', () => {
            const fixture = TestBed.createComponent(OrderItemsCardComponent);
            component = fixture.componentInstance;
            component.isSendToERPEnabled = false;
            fixture.detectChanges();

            const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP'));
            expect(btnSyncToERP).toBeNull();
        });

        it('should be disable when order status is not "Ordered"', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);

            mockOrder.erpSync = new ErpSync();
            ordersFacade.order$ = of(mockOrder);

            const fixture = TestBed.createComponent(OrderItemsCardComponent);
            fixture.componentInstance.syncToERPButtonEnabled = false;
            component = fixture.componentInstance;
            component.isSendToERPEnabled = true;
            fixture.detectChanges();

            const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
            expect(btnSyncToERP.disabled).toBeTruthy();
        });

        it('should be enabled when order status is "Ordered"', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);

            mockOrder.erpSync.status = {value: ProgressStatusEnum.Pending};
            ordersFacade.order$ = of(mockOrder);

            const fixture = TestBed.createComponent(OrderItemsCardComponent);
            fixture.componentInstance.syncToERPButtonEnabled = true;
            component = fixture.componentInstance;
            component.isSendToERPEnabled = true;
            fixture.detectChanges();

            const btnSyncToERP = fixture.debugElement.query(By.css('#btnSyncToERP')).nativeElement as HTMLButtonElement;
            expect(btnSyncToERP.disabled).toBeFalsy();
        });

        it('should display the error-toast message when order items don`t have a valid cost code', () => {
            const toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'error');

            const translocoService = TestBed.inject(TranslocoService);

            const translocoServiceSpy = spyOn(translocoService, 'translate');

            mockOrderLine.items[0].costCode = undefined;
            component.orderLines = mockOrderLine.items;

            component.syncOrder();
            fixture.detectChanges();

            expect(translocoServiceSpy).toHaveBeenCalledWith('orders.orderItems.costCodeItemsWarning');
        });

        it('should display the error-toast message when order contains an item with invalid price', () => {
            const toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'error');

            const translocoService = TestBed.inject(TranslocoService);
            const translocoServiceSpy = spyOn(translocoService, 'translate');

            mockOrderLine.items[0].requestPricing.totalPrice = 0;
            component.orderLines = mockOrderLine.items;

            component.syncOrder();
            fixture.detectChanges();

            expect(translocoServiceSpy).toHaveBeenCalledWith('orders.orderItems.priceOfItemWarning');
        });

        it('should display the error-toast message when order contains an items with invalid price', () => {
            const toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'error');

            const translocoService = TestBed.inject(TranslocoService);
            const translocoServiceSpy = spyOn(translocoService, 'translate');

            component.orderLines = mockOrderLines.items.map(item => {
                item.requestPricing.totalPrice = 0;
                return item;
            });

            component.syncOrder();
            fixture.detectChanges();

            expect(translocoServiceSpy).toHaveBeenCalledWith('orders.orderItems.priceOfItemsWarning');
        });
    });

    describe('Sync Order', () => {
        let ordersFacade: OrdersFacade;
        let toastService: MepToastService;
        let dialogConfirmation: Subject<boolean>;
        let dialogService: MepDialogService;
        let mepAuthenticate: MepAuthenticateFacade;
        let stateService: StateService;
        let isSyncOrderSuccessSubject: Subject<any>;
        let isSyncOrderFailureSubject: Subject<any>;

        beforeEach(() => {
            isSyncOrderSuccessSubject = new Subject();
            isSyncOrderFailureSubject = new Subject();

            toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'error');

            ordersFacade = TestBed.inject(OrdersFacade);
            spyOn(ordersFacade, 'syncOrder');
            spyOn(ordersFacade, 'saveOrder');
            spyOn(ordersFacade, 'orderSelected');

            const sessionToken = {
                uuid: 'uuid-test',
                name: 'name-test',
                email: 'email-test',
            } as SessionToken;

            mepAuthenticate = TestBed.inject(MepAuthenticateFacade);
            mepAuthenticate.sessionToken$ = of(sessionToken);

            stateService = TestBed.inject(StateService);
            stateService.isSendToERPEnabled$ = of(true);

            ordersFacade.isSyncOrderSuccess$ = isSyncOrderSuccessSubject.asObservable();
            ordersFacade.isSyncOrderFailure$ = isSyncOrderFailureSubject.asObservable();

            dialogConfirmation = new Subject<boolean>();
            dialogService = TestBed.inject(MepDialogService);
            spyOn(dialogService, 'customDialog').and.returnValue({
                afterClosed$: dialogConfirmation.asObservable(),
            });

            ordersFacade.order$ = of(mockOrder);
            component.order = mockOrder;
            component.orderLines = mockOrderLine.items;
            component.syncDateTime = undefined;

            let mepGrid: MEPGridComponent;
            mepGrid = (<any>{
                dxGrid: {
                    instance: {
                        beginUpdate: () => {
                        },
                        endUpdate: () => {
                        },
                        columnOption: (id: string, optionName: string, optionValue: string) => {
                        },
                        getCellElement: jasmine.createSpy('getCellElement').and.returnValue(HTMLElement),
                        focus: jasmine.createSpy('focus'),
                    },
                },
            }) as MEPGridComponent;
            component.setGridInitialization = mepGrid;

            component.syncOrder();
        });

        describe('sync confirmed dialog', () => {
            beforeEach(() => {
                dialogConfirmation.next(true);
            });

            it('should sync order and save on dataBase that sync was made', () => {
                const fixture = TestBed.createComponent(OrderItemsCardComponent);
                const component = fixture.componentInstance;

                isSyncOrderSuccessSubject.next(true);
                ordersFacade.order$ = of(mockOrder);
                component.order = mockOrder;

                fixture.detectChanges();

                expect(ordersFacade.syncOrder).toHaveBeenCalled();
                expect(component.syncDateTime).toEqual(undefined);
            });

            it('should display error-toast message', () => {
                const translocoService = TestBed.inject(TranslocoService);
                const translocoServiceSpy = spyOn(translocoService, 'translate');

                isSyncOrderFailureSubject.next({reason: 'reason', type: 'action'});
                fixture.detectChanges();

                expect(component.syncDateTime).toEqual(undefined);
                expect(translocoServiceSpy).toHaveBeenCalledWith('orders.orderItems.syncFailed', {orderNumber: component.order.number, reason: 'reason'});
            });
        });

        describe('sync cancelled dialog', () => {
            beforeEach(() => {
                dialogConfirmation.next(false);
            });

            it('should not sync order and not save on dataBase that sync was made', () => {
                isSyncOrderFailureSubject.next(true);
                fixture.detectChanges();

                expect(ordersFacade.syncOrder).not.toHaveBeenCalled();
                expect(component.syncDateTime).toEqual(undefined);
            });

            it('should display error-toast message', () => {
                expect(component.syncDateTime).toEqual(undefined);
                expect(toastService.error).not.toHaveBeenCalled();
            });
        });
    });

    describe('initializeERPStatus', () => {
        [
            [ProgressStatusEnum.Completed, 'orders.orderItems.erpSyncedCompleted'],
            [ProgressStatusEnum.Failed, 'orders.orderItems.erpSyncedFailed'],
            [ProgressStatusEnum.InProgress, 'orders.orderItems.erpSyncedSubmitted'],
            [ProgressStatusEnum.Pending, ''],
        ].forEach((status) => {
            it(`should handle the status when = ${status}`, () => {
                const order = new OrderResponse();
                order.erpSync = {
                    status: {value: ProgressStatusEnum[status[0]], reason: ''},
                    erpJobCode: '',
                    vendorCode: '',
                    glCode: '',
                    syncDateTime: new Date(),
                };

                component.initializeERPStatus(order);

                expect(component.erpStatusDisplay).toEqual(status[1]);
            });
        });
    });

    it('should setGridColumnEditing', () => {
        component.order.status.value = OrderStatusEnum.Ordered;
        let mepGrid: MEPGridComponent;
        mepGrid = (<any>{
            dxGrid: {
                instance: {
                    beginUpdate: () => {
                    },
                    endUpdate: () => {
                    },
                    columnOption: (id: string, optionName: string, optionValue: string) => {
                    },
                    getCellElement: jasmine.createSpy('getCellElement').and.returnValue(HTMLElement),
                    focus: jasmine.createSpy('focus'),
                },
            },
        }) as MEPGridComponent;
        component.setGridInitialization = mepGrid;
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(mockOrder);
        component.isGridInitialized$.next(true);

        const columnOptionSpy = spyOn(component['mepGrid'].dxGrid.instance as any, 'columnOption');

        component['setGridColumnEditing']();

        expect(columnOptionSpy).toHaveBeenCalledWith('costCode', 'allowEditing', false);
    });

    it('should setupColumnPickerHeight', () => {
        fixture = TestBed.createComponent(OrderItemsCardComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mockColumnPickerBtn = component['document'].createElement('div');
        mockColumnPickerBtn.id = 'columnPickerContainer';
        component['document'].body.appendChild(mockColumnPickerBtn);

        const mockColumnPickerContainer = component['document'].createElement('div');
        mockColumnPickerContainer.classList.add('items-container');
        component['document'].body.appendChild(mockColumnPickerContainer);

        component.setupColumnPickerHeight();
        mockColumnPickerBtn.click();

        expect(mockColumnPickerContainer.style.maxHeight).toBe('250px');
    });

  [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
    describe('delete line item', () => {
      let ordersFacade: OrdersFacade;
      let toastService: MepToastService;
      let dialogConfirmation: Subject<boolean>;
      let dialogService: MepDialogService;
      let translocoService: TranslocoService;
      let isDeleteOrderSuccess: Subject<any>;
      let isDeleteOrderFailure: Subject<any>;
      let isDeleteOrderLineSuccess: Subject<any>;
      let isDeleteOrderLineFailure: Subject<any>;

      beforeEach(() => {
        translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translateObject')
          .withArgs(`orders.orderItems.delete${phaseType}Success` as any)
          .and.returnValue(<any>`Successfully removed the item from the ${phaseType.toLowerCase}`);

        isDeleteOrderSuccess = new Subject();
        isDeleteOrderFailure = new Subject();
        isDeleteOrderLineSuccess = new Subject();
        isDeleteOrderLineFailure = new Subject();

        toastService = TestBed.inject(MepToastService);
        spyOn(toastService, 'success');
        spyOn(toastService, 'error');

        ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'deleteOrderLine');
        spyOn(ordersFacade, 'deleteOrder');

        ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccess.asObservable();
        ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailure.asObservable();
        ordersFacade.isDeleteOrderLineSuccess$ = isDeleteOrderLineSuccess.asObservable();
        ordersFacade.isDeleteOrderLineFailure$ = isDeleteOrderLineFailure.asObservable();

        dialogConfirmation = new Subject<boolean>();
        dialogService = TestBed.inject(MepDialogService);
        spyOn(dialogService, 'customDialog').and.returnValue({
          afterClosed$: dialogConfirmation.asObservable(),
        });

        component.order = {...mockOrder, phaseType: phaseType } as OrderResponse;
        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
        component.orderLines = mockOrderLines.items;

        component.selectedRows$.next([<OrderLineResponse>{ id: '1' }]);
        component.deleteOrderLine();
      });

      it('should display a delete confirmation dialog', () => {
        const translationKey = `${component.translationBaseSelector}.delete${phaseType}Confirmation.`;
        expect(dialogService.customDialog).toHaveBeenCalledWith({
          title: translationKey + 'title',
          message: translationKey + 'message',
          primaryButtonText: translationKey + 'continue',
          secondaryButtonText: translationKey + 'cancel',
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: defaultDialogOptions.dialogWidth,
        } as MEPDialogOptions);
      });

      it('should display a delete confirmation dialog which contains a custom warning message', () => {
        component.orderLines = mockOrderLine.items;
        component.deleteOrderLine();
        expect(dialogService.customDialog).toHaveBeenCalledWith({
          title: `${component.translationBaseSelector}.delete${phaseType}Confirmation.title`,
          message: `${component.translationBaseSelector}.delete${phaseType}Confirmation.lastItemWarning`,
          primaryButtonText: `${component.translationBaseSelector}.delete${phaseType}Confirmation.continue`,
          secondaryButtonText: `${component.translationBaseSelector}.delete${phaseType}Confirmation.cancel`,
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: defaultDialogOptions.dialogWidth,
        } as MEPDialogOptions);
      });

      describe(`Delete confirmation when ${phaseType} has multiple line items`, () => {
        beforeEach(() => {
          dialogConfirmation.next(true);
        });

        it('should delete line item', () => {
          expect(ordersFacade.deleteOrderLine).toHaveBeenCalledWith('1');
        });

        it('should display a success toast message when line item was successfully deleted', () => {
          isDeleteOrderLineSuccess.next(true);
          expect(toastService.success).toHaveBeenCalledWith(`Successfully removed the item from the ${phaseType.toLowerCase}`, null, 750);
        });

        it('should display an error toast message when line item wasn\'t successfully deleted', () => {
          translocoService.translateObject = jasmine
            .createSpy('translateObject')
            .and.returnValue(<any>`The item could not be removed from the ${phaseType.toLowerCase}`);

          isDeleteOrderLineFailure.next(true);

          expect(toastService.error).toHaveBeenCalledWith(`The item could not be removed from the ${phaseType.toLowerCase}`);
        });
      });

      it(`should delete the last item of ${phaseType.toLowerCase} and ${phaseType.toLowerCase}`, () => {
        component.orderLines = mockOrderLine.items;
        component.deleteOrderLine();
        dialogConfirmation.next(true);

        isDeleteOrderLineSuccess.next(true);

        expect(ordersFacade.deleteOrderLine).toHaveBeenCalledWith('1');
      });

      describe('delete cancelled', () => {
        beforeEach(() => {
          dialogConfirmation.next(false);
        });

        it('should not delete the line', () => {
          expect(ordersFacade.deleteOrderLine).not.toHaveBeenCalled();
        });

        it('should not display toast message', () => {
          expect(toastService.success).not.toHaveBeenCalled();
        });
      });
    });

    describe('delete order', () => {
      let ordersFacade: OrdersFacade;
      let toastService: MepToastService;
      let translocoService: TranslocoService;
      let isDeleteOrderSuccess: Subject<any>;
      let isDeleteOrderFailure: Subject<any>;

      beforeEach(() => {
        translocoService = TestBed.inject(TranslocoService);

        isDeleteOrderSuccess = new Subject();
        isDeleteOrderFailure = new Subject();

        toastService = TestBed.inject(MepToastService);
        spyOn(toastService, 'success');
        spyOn(toastService, 'error');

        ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'deleteOrder');

        ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccess.asObservable();
        ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailure.asObservable();

        component.order = {...mockOrder, phaseType: phaseType } as OrderResponse;
        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
        component.orderLines = mockOrderLine.items;

        component['deleteOrder']('1');
      });

      it(`should display a success toast message when ${phaseType.toLowerCase} was successfully deleted`, () => {
        translocoService.translateObject = jasmine
          .createSpy('translateObject')
          .and.returnValue(<any>`The ${phaseType.toLowerCase} was successfully deleted`);

        isDeleteOrderSuccess.next(true);

        expect(toastService.success).toHaveBeenCalledWith(`The ${phaseType.toLowerCase} was successfully deleted`, null, 800);
      });

      it(`should display an error toast message when ${phaseType.toLowerCase} was not successfully deleted`, () => {
        translocoService.translateObject = jasmine
          .createSpy('translateObject')
          .and.returnValue(`Failed to delete the ${phaseType.toLowerCase}`);

        isDeleteOrderFailure.next(true);

        expect(toastService.error).toHaveBeenCalledWith(`Failed to delete the ${phaseType.toLowerCase}`, null, 800);
      });
    });
  });

  [
    {
      value: ['test'],
      expected: ['test']
    },
    {
      value: null,
      expected: []
    }
  ].forEach(data => {
    it('should assign selected order item to selectedRow$ subject when a grid row is selected', waitForAsync(() => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: data.value } as any);

      component.selectedRows$.subscribe((value) => expect(value).toEqual(data.expected));
    }));
  })
});
