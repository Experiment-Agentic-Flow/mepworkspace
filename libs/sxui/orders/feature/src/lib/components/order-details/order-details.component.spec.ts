import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockModule, MockService } from 'ng-mocks';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderDetailsComponent } from './order-details.component';
import { FlexLayoutModule } from '@angular/flex-layout';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxCheckBoxModule, DxDateBoxModule } from 'devextreme-angular';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { By } from '@angular/platform-browser';

describe('OrderDetailsComponent', () => {
  let component: OrderDetailsComponent;
  let fixture: ComponentFixture<OrderDetailsComponent>;

  beforeEach(
    waitForAsync(() => {
      const mockedOrderStatuses = { draft: 'Draft', submitted: 'Submitted' };

      const translocoServiceStub = {
        translateObject() {
          return mockedOrderStatuses;
        },
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };

      const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
        isTranslationLoaded$: of(true),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        order$: EMPTY,
      });

      TestBed.configureTestingModule({
        declarations: [OrderDetailsComponent],
        imports: [
          TranslocoTestingModule,
          ReactiveFormsModule,
          MockModule(FlexLayoutModule),
          MockModule(NgSelectModule),
          MockModule(DxCheckBoxModule),
          MockModule(DxDateBoxModule),
          MockModule(SharedContactsUiModule),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(OrderDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.internalNotesControl).toBeTruthy();
    expect(component.isEmailToSupplierControl).toBeTruthy();
  });

  it('should return undefined controls when order form is not defined', () => {
    component.orderForm = undefined;

    expect(component.internalNotesControl).toBeUndefined();
    expect(component.isEmailToSupplierControl).toBeUndefined();
  });

  it('onSelectedContactsChange() should update order form with extracted emails', () => {
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.orderForm.get('contactEmails').value).toEqual(contacts.map((c) => c.email));
  });

  it('should mark as dirty when contacts selection changed', () => {
    spyOn(component.orderForm.get('contactEmails'), 'markAsDirty');
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.orderForm.get('contactEmails').markAsDirty).toHaveBeenCalled();
  });

  it('should reset form after order details have been received', () => {
    const orderSubject = new Subject<OrderViewModel>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();
    fixture = TestBed.createComponent(OrderDetailsComponent);
    fixture.detectChanges();
    spyOn(fixture.componentInstance.orderForm, 'reset');

    const requiredByDate = new Date();
    orderSubject.next({
      accountNo: 'account-no-1',
      billingAddress: 'billing-address-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-1',
      requiredByDate,
      shippingAddress: 'shipping-address-1',
      status: OrderStatusEnum.Draft,
      supplierName: 'supplier-name-1',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
      isDigital: false
    });

    expect(fixture.componentInstance.orderForm.reset).toHaveBeenCalledWith({
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: ['contact-email-1'],
      requiredByDate,
      shippingAddress: 'shipping-address-1',
      internalNotes: 'internal-notes-1',
    });
  });

  it('should show status as label for digital orders', () => {
    const orderSubject = new Subject<OrderViewModel>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();
    fixture = TestBed.createComponent(OrderDetailsComponent);
    fixture.detectChanges();

    spyOn(fixture.componentInstance.orderForm, 'reset');

    const requiredByDate = new Date();
    orderSubject.next({
      accountNo: 'account-no-2',
      billingAddress: 'billing-address-2',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-2'],
      id: 'id-1',
      internalNotes: 'internal-notes-2',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-2',
      requiredByDate,
      shippingAddress: 'shipping-address-2',
      status: OrderStatusEnum.Draft,
      supplierName: 'Trimble Dev Testing - Distributor 4',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
      isDigital: true,
    });

    const statusElement = fixture.debugElement.query(By.css('.order-field-value'));
    expect(statusElement).toBeDefined();

    expect(fixture.componentInstance.orderForm.reset).toHaveBeenCalledWith({
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: ['contact-email-2'],
      requiredByDate,
      shippingAddress: 'shipping-address-2',
      internalNotes: 'internal-notes-2',
    });
  });

  it('should show status as combo for non-digital orders', () => {
    const orderSubject = new Subject<OrderViewModel>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();
    fixture = TestBed.createComponent(OrderDetailsComponent);
    fixture.detectChanges();

    spyOn(fixture.componentInstance.orderForm, 'reset');

    const requiredByDate = new Date();
    orderSubject.next({
      accountNo: 'account-no-3',
      billingAddress: 'billing-address-3',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-3'],
      id: 'id-1',
      internalNotes: 'internal-notes-3',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-3',
      requiredByDate,
      shippingAddress: 'shipping-address-3',
      status: OrderStatusEnum.Draft,
      supplierName: 'Trimble Dev Testing - Distributor 3',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
      isDigital: false,
    });

    const statusElement = fixture.debugElement.query(By.css('#orderStatus'));
    expect(statusElement).toBeDefined();

    expect(fixture.componentInstance.orderForm.reset).toHaveBeenCalledWith({
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: ['contact-email-3'],
      requiredByDate,
      shippingAddress: 'shipping-address-3',
      internalNotes: 'internal-notes-3',
    });
  });

  it('should clear selected contacts after order details have been received', () => {
    const orderSubject = new Subject<OrderViewModel>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();
    fixture = TestBed.createComponent(OrderDetailsComponent);
    fixture.detectChanges();
    fixture.componentInstance.contactSelectComponent = <any>{
      clearSelectedContacts: jasmine.createSpy('clearSelectedContacts'),
    };

    const requiredByDate = new Date();
    orderSubject.next({
      accountNo: 'account-no-1',
      billingAddress: 'billing-address-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-1',
      requiredByDate,
      shippingAddress: 'shipping-address-1',
      status: OrderStatusEnum.Draft,
      supplierName: 'supplier-name-1',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
      isDigital: false
    });

    expect(fixture.componentInstance.contactSelectComponent.clearSelectedContacts).toHaveBeenCalled();
  });

  it('should emit order details changed event when the form is changed and is not pristine', () => {
    const statusChangeSpy = spyOn(component.orderDetailsChanged, 'emit');

    component.orderForm.markAsDirty();
    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).toHaveBeenCalled();
  });

  it('should not emit order details changed event when the form is changed but is pristine', () => {
    const statusChangeSpy = spyOn(component.orderDetailsChanged, 'emit');

    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).not.toHaveBeenCalled();
  });

  it('should emit email to supplier check changed event when isEmailToSupplier checkbox is changed', () => {
    const statusChangeSpy = spyOn(component.orderEmailToSupplierCheckChanged, 'emit');

    component.onIsEmailToSupplierCheckChange({ value: true });

    expect(statusChangeSpy).toHaveBeenCalledWith(true);
  });

  [
    { contactEmails: [], requiredByDate: null, shippingAddress: null, valid: false },
    {
      contactEmails: ['trimblecorp@net.com'],
      requiredByDate: new Date(),
      shippingAddress: 'USA Westminster CO12',
      valid: true,
    },
  ].forEach((data) =>
    it('orderRequiredDetailsValidationChanged event should emit validation status of required order details', () => {
      const statusChangeSpy = spyOn(component.orderRequiredDetailsValidationChanged, 'emit');

      component.orderForm.markAsDirty();
      component.orderForm.get('contactEmails').setValue(data.contactEmails);
      component.orderForm.get('requiredByDate').setValue(data.requiredByDate);
      component.orderForm.get('shippingAddress').setValue(data.shippingAddress);

      expect(statusChangeSpy).toHaveBeenCalledWith(data.valid);
    })
  );

  [
    { control: { value: 'abc' }, result: null },
    { control: { value: ' ' }, result: { whitespace: true } },
    { control: { value: '' }, result: { whitespace: true } },
    { control: null, result: { whitespace: true } },
  ].forEach((data) => {
    it('whitespacevalidator should validate empty or whitespace control values', () => {
      expect(component.whitespaceValidator(<any>data.control)).toEqual(data.result);
    });
  });

  [
    { control: { value: ['trimblecorp@net.com'] }, result: null },
    { control: { value: [] }, result: { required: true } },
    { control: null, result: { required: true } },
  ].forEach((data) => {
    it('contactEmailsValidator should validate required control values', () => {
      expect(component.contactEmailsValidator(<any>data.control)).toEqual(data.result);
    });
  });

  describe('getTranslationString', () => {
    beforeEach(() => {
      component.orderStatuses = [
        { key: OrderStatusEnum.Draft, translation: 'Draft' },
        { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
        { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
        { key:OrderStatusEnum.Declined, translation: 'Declined' },
      ];
    });

    it('should return translated text when order status is draft', () => {
      const result = component.getTranslationString(OrderStatusEnum.Draft);

      expect(result).toEqual(OrderStatusEnum.Draft);
    });

    it('should return translated text when order status is submitted', () => {
      const result = component.getTranslationString(OrderStatusEnum.Submitted);

      expect(result).toEqual(OrderStatusEnum.Submitted);
    });

    it('should return translated text when order status is ordered', () => {
      const result = component.getTranslationString(OrderStatusEnum.Ordered);

      expect(result).toEqual(OrderStatusEnum.Ordered);
    });

    it('should return translated text when order status is declined', () => {
      const result = component.getTranslationString(OrderStatusEnum.Declined);

      expect(result).toEqual(OrderStatusEnum.Declined);
    });
  });
});
