import { ComponentFixture, TestBed } from "@angular/core/testing";
import { MockService } from "ng-mocks";
import { of } from "rxjs";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { provideTranslocoLocale, TranslocoLocaleModule } from "@ngneat/transloco-locale";
import {
    ErpSync,
    OrderLineResponse,
    OrderResponse,
    OrderStatusEnum,
    Paginated,
    ProgressStatusEnum
} from "@hcworkspace/sxui/orders/model";
import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardComponent } from "./order-items-card.component";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";

describe('OrderItemsCardComponent', () => {
    let component: OrderItemsCardComponent;
    let fixture: ComponentFixture<OrderItemsCardComponent>;
    let mockOrder: OrderResponse;
    let mockAddress: CivicAddress;
    let mockErp: ErpSync;
    let mockOrderLine: Paginated<OrderLineResponse>;

    beforeEach(() => {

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

        const mockGridOptions = () => ({
            height: '500px',
            editing: {},
            columns: [{}] as any,
            dataSource: [],
        });

        const gridConfigFactoryStub = MockService(OrderItemsCardGridConfig, {
            getGridOptions: () => mockGridOptions(),
        });

        TestBed.configureTestingModule({
            declarations: [
                OrderItemsCardComponent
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
            ],
            providers: [
                {provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub},
                provideTranslocoLocale(),
                {provide: OrderItemsCardGridConfig, useFactory: () => gridConfigFactoryStub},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(OrderItemsCardComponent);
        component = fixture.componentInstance;
        component.order = mockOrder;
        component.orderLines = mockOrderLine.items;

    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call setupGridOptions and setupDatasource', () => {
        const setupGridOptionsSpy = spyOn(component, 'setupGridOptions');
        const setupDatasourceSpy = spyOn(component, 'setupDatasource')

        component.ngOnInit();

        expect(setupGridOptionsSpy).toHaveBeenCalled();
        expect(setupDatasourceSpy).toHaveBeenCalled();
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
        expect(component.gridOptions.editing.allowUpdating).toBeFalse();
        expect(component.gridOptions.toolbarOptions.visible).toBeTrue();
        expect(component.gridOptions.toolbarOptions.showColumnPicker).toBeTrue();
    });
});
