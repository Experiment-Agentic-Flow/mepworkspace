import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { OrderDetailsCardComponent } from "./order-details-card.component";
import { MockModule, MockService } from "ng-mocks";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { EMPTY, Subject } from "rxjs";
import { DatePipe } from "@angular/common";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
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
        provideZoneChangeDetection()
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

    it('should disable glCodeControl when sync order succeeded', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        let isSyncOrderSuccessSubject: Subject<any>;
        isSyncOrderSuccessSubject = new Subject();
        ordersFacade.isSyncOrderSuccess$ = isSyncOrderSuccessSubject.asObservable();

        const disableSpy = spyOn(component.glCodeControl, 'disable')

        component.ngOnInit();
        isSyncOrderSuccessSubject.next(true);

        expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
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
            const address: string = component.getValue(component.order.billing.address1);

            expect(component.order.billing.address1).toBe(address);
        });

        it('should return dashes', () => {
            const dashes: string = component.getValue('');

            expect(dashes).toBe('--');
        });
    });

    ['delivery', 'billing'].forEach(addressType => {

      describe(`should return address values or dashes for ${addressType} address`, () => {

        it(`should return ${addressType} address values`, () => {
          component.order = mockOrder;
          const address: string = component.getAddress(addressType);
          expect(address).toBe('address-1 address-2 city state postalCode country');
        });

        [null, undefined].forEach(val => {
          it(`should return dashes when ${addressType} address is ${val}`, () => {
            component.order = {
              ...mockOrder,
              [addressType]: val
            };
            const address: string = component.getAddress(addressType);
            expect(address).toBe('--');
          });
        });

        it(`should return dashes when ${addressType} address properties are empty`, () => {
          component.order = {
            ...mockOrder,
            [addressType]: {
              address1: '',
              address2: undefined,
              stateProvince: '',
              city: null,
              postalCode: '',
              country: null,
            }
          };
          const address: string = component.getAddress(addressType);
          expect(address).toBe('--');
        });
      });
    });

    [
      {
        value: new Date('2024-03-25T18:00:00Z'),
        expected: '03/25/2024'
      },
      {
        value: null,
        expected: '--'
      },
      {
        value: undefined,
        expected: '--'
      },
    ].forEach(item => {
      it(`should return expected value when requiredByDate is ${item.value}`, () => {
        component.order = {
          ...mockOrder,
          requiredByDate: item.value
        };
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('MM/dd/yyyy');
        const requiredByDate = component.getRequiredByDate(component.order.requiredByDate);
        expect(requiredByDate).toEqual(item.expected);
      });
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

    describe('get Internal Notes and Contact Emails', () => {
      const mockOrder = {
        contactEmails: ['contact-email-1'],
        internalNotes: 'internal-notes-1',
      } as OrderResponse;

      const notes = 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Amet ipsa, iste nihil possimus sunt unde! Ad adipisci at dignissimos fugit minima necessitatibus nulla obcaecati rerum voluptas voluptatum? Assumenda, quidem, quo.';
      [
        {internalNotes: notes, result: notes, showMore: false, case: ' < 250 characters'},
        {internalNotes: notes + notes, result: notes + notes.slice(0, 29) + '...', showMore: true, case: ' > 250 characters'},
      ].forEach((data) => {
        it(`should slice the text when it's ${data.case}`, () => {
          mockOrder.internalNotes = data.internalNotes;
          component.order = mockOrder;
          component.showMore = data.showMore;
          expect(notes.length).toEqual(221);
          expect(component.getInternalNotes()).toEqual(data.result);
        })
      });

      [
        {order: mockOrder, result: 'contact-email-1'},
        {order: {...mockOrder, contactEmails: []}, result: '--'},
        {order: {...mockOrder, contactEmails: null}, result: '--'},
        {order: {...mockOrder, contactEmails: undefined}, result: '--'},
      ].forEach((data) => {
        it(`should return ${data.result} on getContactEmails when contactEmails is ${data.order.contactEmails}`, () => {
          component.order = data.order;
          expect(component.getContactEmails()).toBe(data.result);
        });
      });
    });

    it('should change value on showMoreClick', () => {
      component.showMore = false;
      component.showMoreClick();
      expect(component.showMore).toBeTrue();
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
