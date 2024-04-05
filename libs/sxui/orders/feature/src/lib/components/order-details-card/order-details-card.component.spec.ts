import { ComponentFixture, TestBed } from "@angular/core/testing";
import { OrderDetailsCardComponent } from "./order-details-card.component";
import { MockModule, MockService } from "ng-mocks";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { EMPTY } from "rxjs";
import { DatePipe } from "@angular/common";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { OrderStatusService } from "../../services/order-status.service";
import { ErpSync, OrderResponse, OrderStatusEnum, ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";
import { ReactiveFormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";

describe('OrderDetailsCardComponent', () => {
    let component: OrderDetailsCardComponent;
    let fixture: ComponentFixture<OrderDetailsCardComponent>;
    let mockOrder: OrderResponse;
    let mockAddress: CivicAddress;
    let mockErp: ErpSync;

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

        const ordersFacadeStub = MockService(OrdersFacade, {
            order$: EMPTY,
        });

        const orderStatusServiceStub = MockService(OrderStatusService, {
            getOrderStatuses() {
                return [
                    {key: OrderStatusEnum.Draft, translation: 'Draft'},
                    {key: OrderStatusEnum.Submitted, translation: 'Submitted'},
                    {key: OrderStatusEnum.Ordered, translation: 'Ordered'},
                    {key: OrderStatusEnum.Declined, translation: 'Declined'},
                    {key: OrderStatusEnum.ChangesPending, translation: 'ChangesPending'},
                    {key: OrderStatusEnum.Resubmitted, translation: 'Resubmitted'},
                ];
            },
        });

        TestBed.configureTestingModule({
            declarations: [
                OrderDetailsCardComponent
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
                ReactiveFormsModule.withConfig({warnOnNgModelWithFormControl: 'never'}),
                MockModule(NgSelectModule),
            ],
            providers: [
                {provide: OrdersFacade, useFactory: () => ordersFacadeStub},
                {provide: DatePipe},
                {provide: OrderStatusService, useFactory: () => orderStatusServiceStub},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(OrderDetailsCardComponent);
        component = fixture.componentInstance;

    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should setupOrderForm', () => {
        component['setupOrderForm']();

        expect(component.statusControl.value).toEqual(null);
    });

    it('should emit order details changed event when the form is changed and is not pristine', () => {
        const statusChangeSpy = spyOn(component.detailsChanged, 'emit');
        component.order = mockOrder;

        component['setupOrderForm']();
        component.orderForm.markAsDirty();
        component.statusControl.patchValue({key: OrderStatusEnum.Submitted, translation: OrderStatusEnum.Submitted});

        expect(statusChangeSpy).toHaveBeenCalled();
    });

    it('should NOT emit order details changed event when the form is changed but is pristine', () => {
        const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

        component['setupOrderForm']();
        component.statusControl.setValue({key: OrderStatusEnum.Submitted, translation: OrderStatusEnum.Submitted});

        expect(statusChangeSpy).not.toHaveBeenCalled();
    });

    it('should set statusControl value onOrderChange', () => {
        component.order = mockOrder;

        component['setupOrderForm']();
        component.ngOnChanges();

        expect(component.statusControl.value).toEqual({key: OrderStatusEnum.Submitted, translation: OrderStatusEnum.Submitted});
        expect(component.glCodeControl.value).toEqual(mockOrder.erpSync.glCode);
    });

    describe('should set isOrderReadonly', () => {
        const statuses = [
            OrderStatusEnum.Submitted,
            OrderStatusEnum.Resubmitted,
            OrderStatusEnum.ChangesPending
        ];

        statuses.forEach(status => {
            it(`should set isOrderReadonly when orders status is ${status}`, () => {
                component.order = mockOrder;
                component.order.isDigital = true;
                component.order.status.value = status;

                component['setupOrderForm']();
                component.ngOnChanges();

                expect(component.isOrderReadonly).toBeTrue();
            });
        });
    });

    it('should set/emit values onStatusChanged', () => {
        component.order = mockOrder;
        const syncOrderValidationChangedSpy = spyOn(component.syncOrderValidationChanged, 'emit');
        const syncOrderEventSpy = spyOn(component.syncOrderEvent, 'emit');
        const validateERPFieldsSpy = spyOn((component as any), 'validateERPFields');

        component.onStatusChanged();

        expect(component.isSendSubmitted).toBeFalse();
        expect(component.isSyncSubmitted).toBeFalse();
        expect(component.isDraft).toBeFalse();
        expect(syncOrderValidationChangedSpy).toHaveBeenCalledWith(false);
        expect(syncOrderEventSpy).toHaveBeenCalledWith(false);
        expect(validateERPFieldsSpy).toHaveBeenCalled();
    });

    describe('should return value or dashes', () => {
        beforeEach(() => {
            component.order = mockOrder;
        });

        it('should return value', () => {
            const address: string = component.getValue(component.order.billing.address1) as string;

            expect(component.order.billing.address1).toBe(address);
        });

        it('should return dashes', () => {
            const dashes: string = component.getValue('') as string;

            expect(dashes).toBe('--');
        });
    });

    it('should getRequiredByDate', () => {
        component.order = {
            ...mockOrder,
            requiredByDate: new Date('2024-03-25T18:00:00Z')
        };
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('MM/dd/yyyy');
        const requiredByDate = component.getRequiredByDate(component.order.requiredByDate);
        expect(requiredByDate).toEqual('03/25/2024');
    });

    describe('Order RequiredByDate', () => {
        [
            {requiredDate: new Date('0001-01-01T00:00:00Z'), result: null},
            {requiredDate: new Date(), result: new Date()}
        ].forEach((data) => {
            it(`should display ${data.result} for order requiredByDate field if it has the value ${data.requiredDate}`, () => {
                mockOrder.requiredByDate = data.requiredDate;
                component.order = mockOrder;

                component['checkOrderRequiredByDate'](component.order);

                expect(component.order.requiredByDate).toEqual(data.result);
            })

        });
    });

    it('should changeGlCodeVisible', () => {
        component.changeGlCodeVisible(false);
        expect(component.glCodeVisible).toBeFalse();
    });

    it('should submitSyncRequest', () => {
        component.order = mockOrder;
        component.erpJobCode = 'erpJobCode';
        component.vendorCode = 'vendorCode';
        const detailsChangedSpy = spyOn(component.detailsChanged, 'emit');
        const syncOrderValidationChangedSpy = spyOn(component.syncOrderValidationChanged, 'emit');
        component.glCodeControl.patchValue('glCode')

        component.submitSyncRequest();

        expect(component.isSyncSubmitted).toBeTrue();
        expect(detailsChangedSpy).toHaveBeenCalledWith(component.order);
        expect(syncOrderValidationChangedSpy).toHaveBeenCalledWith(true);
    });

    [
        { control: { value: 'abc' }, result: null },
        { control: { value: ' ' }, result: { required: true } },
        { control: { value: '' }, result: { required: true } },
        { control: null, result: { required: true } },
    ].forEach((data) => {
        it('requiredValidator should validate null, empty or whitespace control values', () => {
            component.order = { status: OrderStatusEnum.Submitted } as any;
            expect(component.requiredValidator(<any>data.control)).toEqual(data.result);
        });
    });


    describe('getStatusTranslation', () => {
        beforeEach(() => {
            component.orderStatuses = [
                { key: OrderStatusEnum.Draft, translation: 'Draft' },
                { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
                { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
                { key: OrderStatusEnum.Declined, translation: 'Declined' },
                { key: OrderStatusEnum.ChangesPending, translation: 'ChangesPending' },
                { key: OrderStatusEnum.Resubmitted, translation: 'Resubmitted' },
            ];
        });

        it('should return translated text when order status is draft', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.Draft);

            expect(result).toEqual(OrderStatusEnum.Draft);
        });

        it('should return translated text when order status is submitted', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.Submitted);

            expect(result).toEqual(OrderStatusEnum.Submitted);
        });

        it('should return translated text when order status is ordered', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.Ordered);

            expect(result).toEqual(OrderStatusEnum.Ordered);
        });

        it('should return translated text when order status is declined', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.Declined);

            expect(result).toEqual(OrderStatusEnum.Declined);
        });

        it('should return translated text when order status is changes pending', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.ChangesPending);

            expect(result).toEqual(OrderStatusEnum.ChangesPending);
        });

        it('should return translated text when order status is Resubmitted', () => {
            const result = component.getStatusTranslation(OrderStatusEnum.Resubmitted);

            expect(result).toEqual(OrderStatusEnum.Resubmitted);
        });
    });
});
