import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { filter, map, pairwise, take, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { CivicAddress, OrderResponse, OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { OrderStatusService } from '../../services/order-status.service';
import { StateService } from '../../application-services/state.service';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MEPToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import isEqual from 'lodash.isequal';
import { OrderCivicAddressComponent } from '../order-civic-address/order-civic-address.component';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;
  @ViewChild(OrderCivicAddressComponent) orderCivicAddressComponent: OrderCivicAddressComponent;

  @Output() detailsChanged = new EventEmitter();
  @Output() validationChanged = new EventEmitter<{ isValid: boolean }>();
  @Output() syncOrderValidationChnaged = new EventEmitter<boolean>();
  @Output() deleteOrder = new EventEmitter();

  orderContacts$: Observable<Partial<Contact>[]>;
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderResponse>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;
  isOrderReadonly = false;
  isOrderDraft = false;
  enableERPValidation = false;
  selectedTab: number;
  sameAddressIsCheck: boolean;
  selectedProject: ProcurementProjectResponse;
  isChecked: boolean;
  billingAddress: CivicAddress;
  deliveryAddress: CivicAddress;

  private unsubscribe$ = new Subject();
  sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  isEmailToSupplierEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  saveOrderEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  get isEmailToSupplierControl() {
    return this.orderForm?.get('isEmailToSupplier');
  }
  get contactEmailsControl() {
    return this.orderForm?.get('contactEmails');
  }
  get requiredByDateControl() {
    return this.orderForm?.get('requiredByDate');
  }
  get glCodeControl() {
    return this.orderForm?.get('glCode');
  }
  get vendorCodeControl() {
    return this.orderForm?.get('vendorCode');
  }
  get erpJobCodeControl() {
    return this.orderForm?.get('erpJobCode');
  }
  get internalNotesControl() {
    return this.orderForm?.get('internalNotes');
  }
  get statusControl() {
    return this.orderForm?.get('status');
  }

  isSendSubmitted = false;
  isSyncSubmitted = false;
  isSendToERPEnabled$: Observable<boolean>;
  areOrderDeliveryFormsValid: boolean;
  ordersToolbarItems: MEPToolbarItem[];

  constructor(
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private orderStatusService: OrderStatusService,
    private stateService: StateService,
    private matIconRegistry: MatIconRegistry,
    private domSanitzer: DomSanitizer,
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;

    this.matIconRegistry.addSvgIcon(
      'delivery-details',
      this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/delivery-details.svg')
    );

    this.matIconRegistry.addSvgIcon(
      'order-details',
      this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/order-details.svg')
    );
  }

  submit() {
    this.isSyncSubmitted = false;
    this.isSendSubmitted = true;
    this.validate();

    let isOrderDetailFormValid = this.contactEmailsControl.valid;

    if(!isOrderDetailFormValid || !this.areOrderDeliveryFormsValid) {
      this.changeTab(this.areOrderDeliveryFormsValid, isOrderDetailFormValid);
    }
  }

  ngOnInit(): void {
    this.setupOrderForm();

    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({ id: email, email: email })) : []))
    );

    this.ordersFacade.order$.pipe(
        filter((order) => !!order),
        take(1)
      ).subscribe((order) => {

        this.stateService.getProject(order.projectId);

        this.stateService.selectedProject$.pipe(
            filter((selectedProject) => selectedProject != null),
            take(2)
          ).subscribe((selectedProject) => {
          this.selectedProject = selectedProject as ProcurementProjectResponse;
        })
    });

    combineLatest([this.ordersFacade.order$, this.ordersTranslocoLoadService.isTranslationLoaded$])
      .pipe(
        filter(([order, _]) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.order = cloneDeep(order);
        this.checkOrderRequiredByDate(this.order);

        this.addressesAreNull();

        this.isOrderReadonly =
          this.order.isDigital &&
          (this.order.status.value === OrderStatusEnum.Submitted || this.order.status.value === OrderStatusEnum.Resubmitted);
        this.isOrderDraft = this.order.status.value === OrderStatusEnum.Draft;
        this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
        this.contactSelectComponent?.clearSelectedContacts();
        this.orderForm.patchValue(
          {
            status: this.order.status.value,
            isEmailToSupplier: this.order.isEmailToSupplier,
            contactEmails: this.order.contactEmails,
            requiredByDate: this.order.requiredByDate,
            internalNotes: this.order.internalNotes,
            glCode: this.order.erpSync.glCode,
            vendorCode: this.order.erpSync.vendorCode,
            erpJobCode:  this.selectedProject?.procurement?.erpJobCode,
          },
          { emitEvent: false }
        );
        this.setupToolbar();
      });

    const changeOrder$ = this.ordersFacade.order$.pipe(
      pairwise(),
      filter(([previousOrder, currentOrder]) => previousOrder?.id != currentOrder?.id)
    );
    const saveOrderSuccess$ = this.ordersFacade.isSaveOrderSuccess$;
    const sendOrderSuccess$ = this.ordersFacade.isSendOrderSuccess$;
    merge(changeOrder$, saveOrderSuccess$, sendOrderSuccess$)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isSendSubmitted = false;
        this.orderForm.markAsPristine();
      });
  }

  saveOrder() {
    this.saveOrderEvent.emit();
  }

  submitSyncRequest() {
    this.enableERPValidation = true;
    this.isSendSubmitted = false;
    this.isSyncSubmitted = true;

    this.validateERPFields();
    this.orderCivicAddressComponent.submitSyncRequest();

    let isOrderDetailFormValid = this.erpJobCodeControl.valid && this.glCodeControl.valid && this.vendorCodeControl.valid;

    if(!isOrderDetailFormValid || !this.areOrderDeliveryFormsValid) {
      this.changeTab(this.areOrderDeliveryFormsValid, isOrderDetailFormValid);
    }

    this.syncOrderValidationChnaged.emit(isOrderDetailFormValid && this.areOrderDeliveryFormsValid);
    this.enableERPValidation = false;
  }

  onDelete(){
    this.deleteOrder.emit();
  }

  onOrderDeliveryDetailsChanged(event: any) {
    if(this.sameAddressIsCheck) {
      this.order.billing = this.order.delivery = event.updatedOrder.billing;
    } else {
      this.order = {
        billing: event.updatedOrder.billing,
        delivery: event.updatedOrder.delivery
      } as OrderResponse;
    }

    this.areOrderDeliveryFormsValid = event.areFormsValid;
    this.ordersFacade.orderDetailsChanged(this.order);
  }

  onStatusChanged(_: any) {
    this.isSendSubmitted = false;
    this.isSyncSubmitted = false;
    this.isOrderDraft = this.order.status.value === OrderStatusEnum.Draft;
    this.syncOrderValidationChnaged.emit(false);
    this.validateERPFields();
    this.validate();
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
  }

  onIsEmailToSupplierCheckChange(e: { value: boolean }) {
    this.isEmailToSupplierEvent.emit(e.value);
    this.isSendSubmitted = false;
    this.validate();
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (
      this.isSendSubmitted &&
      isEmpty &&
      this.isEmailToSupplierControl?.value &&
      !this.contactSelectComponent?.validateSelectedContacts()
    ) {
      return { required: true };
    }

    if (this.contactSelectComponent) {
      this.contactSelectComponent.showRequiredValidatorError = false;
    }

    return null;
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty && this.isFormValidationEnabled()) {
      return { required: true };
    }
    return null;
  }

  maxLenghtValidator(control: AbstractControl) {
    const value = control?.value;
    const validation = typeof value === 'string' && value.length > 50;

    if (validation && this.isFormValidationEnabled()) {
      return { maxlength: true };
    }

    return null;
  }

  getStatusTranslation(status) {
    const orderStatus = this.orderStatuses.find((obj) => obj.key === status);
    return orderStatus.translation;
  }

  onSameAddressCheckChange(event: { value: boolean }) {
    this.sameAddressIsCheck = event.value;
    this.sameAddressEvent.emit(event.value);
 }

  addressesAreNull() {
    const billingIsNull = Object.values(this.order?.billing).every(value => value === null);
    const deliveryIsNull = Object.values(this.order?.delivery).every(value => value === null);

    if(billingIsNull && deliveryIsNull) {
      this.isChecked = false;
    } else {
      this.billingAddress = this.order.billing;
      this.deliveryAddress = this.order.delivery;
      this.isChecked = isEqual(this.order.billing, this.order.delivery)
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private setupOrderForm() {
    const ERPFieldRequiredValidator = (control: AbstractControl) => {
      if (this.enableERPValidation) {
        return this.requiredValidator(control);
      }
      return null;
    };

    this.orderForm = this.formBuilder.group({
      status: null,
      isEmailToSupplier: false,
      contactEmails: [[], [this.contactEmailsValidator.bind(this)]],
      requiredByDate: [null, [this.requiredValidator.bind(this)]],
      glCode: [null, [ERPFieldRequiredValidator]],
      vendorCode: [null, [ERPFieldRequiredValidator]],
      erpJobCode: [null, [ERPFieldRequiredValidator, this.maxLenghtValidator.bind(this)]],
      internalNotes: null
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.order.isEmailToSupplier = this.isEmailToSupplierControl.value;
        this.order.contactEmails = this.contactEmailsControl.value;
        this.order.requiredByDate = this.requiredByDateControl.value;
        this.order.internalNotes = this.internalNotesControl.value;
        this.order.erpSync.erpJobCode = this.erpJobCodeControl.value;
        this.order.erpSync.glCode = this.glCodeControl.value;
        this.order.erpSync.vendorCode = this.vendorCodeControl.value;
        this.order.status.value = this.statusControl.value;
        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.validationChanged.emit({ isValid: this.orderForm.valid && this.areOrderDeliveryFormsValid });
    });
  }

  private setupToolbar(){
    this.ordersToolbarItems = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteOrder',
        tooltipText: this.translocoService.translate('orders.deleteOrderTooltip'),
        itemClicked: () => {
          this.onDelete()
        },
      }
    ];
  }

  private validateERPFields() {
    this.erpJobCodeControl.updateValueAndValidity();
    this.glCodeControl.updateValueAndValidity();
    this.vendorCodeControl.updateValueAndValidity();
  }

  private validate() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
  }

  private isFormValidationEnabled() {
    var validationEnabled =
      (this.order.status && this.order.status.value !== OrderStatusEnum.Draft) ||
      this.isEmailToSupplierControl?.value ||
      this.order.isDigital;
    return validationEnabled;
  }

  private changeTab(isOrderDeliveryFormValid: boolean, isOrderDetailFormValid: boolean) {
    this.selectedTab = !isOrderDeliveryFormValid && isOrderDetailFormValid ? 1 : 0;
  }

  // the requiredByDate comes with a min value from the server
  // we don't wnat to display that so we change the value to null
  private checkOrderRequiredByDate(order: OrderResponse) {
    if(order.requiredByDate != null) {
      var orderDate = new Date(this.order.requiredByDate).toISOString();
      var minDate = new Date('0001-01-01T00:00:00Z').toISOString();

      if(orderDate === minDate){
        order.requiredByDate = null;
      }
    }
  }
}
