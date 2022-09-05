import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
  let orderBehaviorSubject$: Subject<OrderViewModel>;

  beforeEach(
    waitForAsync(() => {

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
          { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        ],
      }).compileComponents();

      const ordersFacade = TestBed.inject(OrdersFacade);
      orderBehaviorSubject$ = new Subject<OrderViewModel>();
      ordersFacade.order$ = orderBehaviorSubject$.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      orderBehaviorSubject$.next({} as any);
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

  it('onStatusChanged() should emit an orderStatusChanged event', () => {
    spyOn(component.statusChanged, 'emit');

    component.onStatusChanged({});

    expect(component.statusChanged.emit).toHaveBeenCalled();
  });

  it('should reset form after order details have been received', () => {
    component.orderForm.reset = jasmine.createSpy('reset');

    const requiredByDate = new Date();
    orderBehaviorSubject$.next({
      accountNo: 'account-no-1',
      billingAddress: 'billing-address-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-1',
      requiredByDate,
      shippingAddress: 'shipping-address-1',
      status: OrderStatusEnum.Draft,
      supplierName: 'supplier-name-1',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
    });

    expect(component.orderForm.reset).toHaveBeenCalledWith({
        status: OrderStatusEnum.Draft,
        isEmailToSupplier: false,
        contactEmails: ['contact-email-1'],
        requiredByDate,
        shippingAddress: 'shipping-address-1',
        internalNotes: 'internal-notes-1',
      });
  });

  it('should clear selected contacts after order details have been received', () => {
    component.contactSelectComponent = {
      clearSelectedContacts: jasmine.createSpy('clearSelectedContacts'),
      validateSelectedContacts: () => {},
    } as any;

    const requiredByDate = new Date();
    orderBehaviorSubject$.next({
      accountNo: 'account-no-1',
      billingAddress: 'billing-address-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      purchaseOrderNo: 'purchase-order-no-1',
      requiredByDate,
      shippingAddress: 'shipping-address-1',
      status: OrderStatusEnum.Draft,
      supplierName: 'supplier-name-1',
      totalOrderCost: 1000,
      totalOrderQuantity: 10,
    });

    fixture.detectChanges();

    expect(component.contactSelectComponent.clearSelectedContacts).toHaveBeenCalled();
  });

  it('should emit order details changed event when the form is changed and is not pristine', () => {
    const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

    component.orderForm.markAsDirty();
    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).toHaveBeenCalled();
  });

  it('should not emit order details changed event when the form is changed but is pristine', () => {
    const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).not.toHaveBeenCalled();
  });

  it('should emit email to supplier check changed event when isEmailToSupplier checkbox is changed', () => {
    const statusChangeSpy = spyOn(component.emailToSupplierCheckChanged, 'emit');

    component.onIsEmailToSupplierCheckChange({ value: true });

    expect(statusChangeSpy).toHaveBeenCalledWith(true);
  });

  [
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: [],
      requiredByDate: null,
      shippingAddress: null,
      valid: true,
    },
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      shippingAddress: null,
      valid: true,
    },
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: new Date(),
      shippingAddress: 'test',
      valid: true,
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: true,
      contactEmails: [],
      requiredByDate: null,
      shippingAddress: null,
      valid: false,
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      shippingAddress: null,
      valid: false,
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: new Date(),
      shippingAddress: null,
      valid: false,
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      shippingAddress: 'test',
      valid: false,
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: new Date(),
      shippingAddress: 'test',
      valid: true,
    },
  ].forEach((data) =>
    it('validationChanged event should emit the correct validation status of the order details form as form values are changed', () => {
      component.validationChanged.emit = jasmine.createSpy('emit');

      component.order.status = data.status;
      component.orderForm.markAsDirty();
      component.isEmailToSupplierControl.setValue(data.isEmailToSupplier);
      component.contactEmailsControl.setValue(data.contactEmails);
      component.contactEmailsControl.setValue(data.contactEmails);
      component.requiredByDateControl.setValue(data.requiredByDate);
      component.shippingAddressControl.setValue(data.shippingAddress);

      expect(component.validationChanged.emit).toHaveBeenCalledWith({ isFormValid: data.valid });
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
      component.isEmailToSupplierControl.setValue(true);

      expect(component.contactEmailsValidator(<any>data.control)).toEqual(data.result);
    });
  });

  [
    { control: { value: new Date() }, result: null },
    { control: { value: null }, result: { required: true } },
    { control: null, result: { required: true } },
  ].forEach((data) => {
    it('requiredByDate should validate required values', () => {
      expect(component.requiredByDateValidator(<any>data.control)).toEqual(data.result);
    });
  });

  describe(' - Non Digital order - ', () => {
    [{ isDigital: false }, { isDigital: undefined }, { isDigital: null }].forEach((data) => {
      it('Email order supplier checkbox details should be available', () => {
        const orderSubject = new Subject<OrderViewModel>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();
        fixture = TestBed.createComponent(OrderDetailsComponent);
        fixture.detectChanges();

        const requiredByDate = new Date();
        orderSubject.next({
          accountNo: 'account-no-1',
          billingAddress: 'billing-address-1',
          bomName: 'bom-name-1',
          contactEmails: ['contact-email-1'],
          id: 'id-1',
          internalNotes: 'internal-notes-1',
          isDigital: data.isDigital,
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          purchaseOrderNo: 'purchase-order-no-1',
          requiredByDate,
          shippingAddress: 'shipping-address-1',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-1',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
        });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('#email-order-to-supplier-checkbox'))).toBeDefined();
        expect(fixture.debugElement.query(By.css('#email-order-to-supplier-text'))).toBeDefined();
      });

      it('Contacts selector should be available', () => {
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
          isDigital: data.isDigital,
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          purchaseOrderNo: 'purchase-order-no-1',
          requiredByDate,
          shippingAddress: 'shipping-address-1',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-1',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
        });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('#contacts-selector'))).toBeDefined();
      });
    });

  });

  describe(' - Digital order - ', () => {
    it('Email order supplier checkbox details should not be available', async () => {
      const orderSubject = new Subject<OrderViewModel>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);
      fixture.detectChanges();

      const requiredByDate = new Date();
      orderSubject.next({
        accountNo: 'account-no-1',
        billingAddress: 'billing-address-1',
        bomName: 'bom-name-1',
        contactEmails: ['contact-email-1'],
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isDigital: true,
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate,
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
      });
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#email-order-to-supplier-checkbox'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#email-order-to-supplier-text'))).toBeNull();
    });

    it('Contacts selector should not be available', () => {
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
        isDigital: true,
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate,
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
      });
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#contacts-selector'))).toBeNull();
    });
  });
});
