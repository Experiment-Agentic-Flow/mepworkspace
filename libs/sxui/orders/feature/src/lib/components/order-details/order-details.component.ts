import { OrderDeliveryDetailsComponent } from './../order-delivery-details/order-delivery-details.component';
import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { filter, map, pairwise, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderResponse, OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { OrderStatusService } from '../../services/order-status.service';
import { StateService } from '../../application-services/state.service';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MEPToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;
  @ViewChild(OrderDeliveryDetailsComponent) orderDeliveryDetailsComponent: OrderDeliveryDetailsComponent;

  @Input() syncOrderEnabled: boolean;
  @Output() detailsChanged = new EventEmitter();
  @Output() validationChanged = new EventEmitter<{ isFormValid: boolean }>();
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


  private unsubscribe$ = new Subject();
  sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  get isEmailToSupplierControl() {
    return this.orderForm?.get('isEmailToSupplier');
  }
  get contactEmailsControl() {
    return this.orderForm?.get('contactEmails');
  }
  get requiredByDateControl() {
    return this.orderForm?.get('requiredByDate');
  }
  get shippingAddressControl() {
    return this.orderForm?.get('shippingAddress');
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
  get billingAddressControl() {
    return this.orderForm?.get('billingAddress');
  }
  get statusControl() {
    return this.orderForm?.get('status');
  }

  isSubmitted = false;
  isSyncSubmitted = false;
  isSendToERPEnabled$: Observable<boolean>;
  isDigitalOrdersEnabled$: Observable<boolean>;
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
    this.isDigitalOrdersEnabled$ = this.stateService.isDigitalOrdersEnabled$;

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
    this.isSubmitted = true;
    this.validate();
  }

  ngOnInit(): void {
    this.setupOrderForm();

    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({ id: email, email: email })) : []))
    );

    combineLatest([this.ordersFacade.order$, this.ordersTranslocoLoadService.isTranslationLoaded$])
      .pipe(
        filter(([order, _]) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.order = cloneDeep(order);
        this.checkOrderRequiredByDate(this.order);

        this.stateService.getProject(this.order.projectId);

        this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
          this.selectedProject = selectedProject as ProcurementProjectResponse;
        })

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
            shippingAddress: this.order.delivery?.address1, //this field will be deleted soon in this task: https://jira.trimble.tools/browse/CONHI-27554
            billingAddress: this.order.billing?.address1, //this field will be deleted soon in this task: https://jira.trimble.tools/browse/CONHI-27554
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
        this.isSubmitted = false;
        this.orderForm.markAsPristine();
      });

  }

  submitSyncRequest() {
    this.enableERPValidation = true;
    this.isSyncSubmitted = true;

    this.validateERPFields();
    this.orderDeliveryDetailsComponent.submitSyncRequest();

    let isOrderDeliveryFormValid = this.orderDeliveryDetailsComponent.orderDeliveryForm?.valid;
    let isOrderDetailFormValid = this.erpJobCodeControl.valid && this.glCodeControl.valid && this.vendorCodeControl.valid;

    if(!isOrderDetailFormValid || !isOrderDeliveryFormValid) {
      this.changeTab(isOrderDeliveryFormValid, isOrderDetailFormValid);
    }

    this.syncOrderValidationChnaged.emit(isOrderDetailFormValid && isOrderDeliveryFormValid);
    this.enableERPValidation = false;
  }

  onDelete(){
    this.deleteOrder.emit();
  }

  onOrderDeliveryDetailsChanged(updatedOrder: OrderResponse) {
    if(this.sameAddressIsCheck) {
      this.order.billing = this.order.delivery = updatedOrder.billing;
    } else {
      this.order = {
        billing: updatedOrder.billing,
        delivery: updatedOrder.delivery
      } as OrderResponse;
    }

    this.ordersFacade.orderDetailsChanged(this.order);
  }

  onStatusChanged(_: any) {
    this.isSubmitted = false;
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
    this.isSubmitted = false;
    this.validate();
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (
      this.isSubmitted &&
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
      shippingAddress: [null, [this.requiredValidator.bind(this)]],
      billingAddress: [null, [this.requiredValidator.bind(this)]],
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
        this.order.delivery.address1 = this.shippingAddressControl.value;
        this.order.internalNotes = this.internalNotesControl.value;
        this.order.billing.address1 = this.billingAddressControl.value;
        this.order.erpSync.erpJobCode = this.erpJobCodeControl.value;
        this.order.erpSync.glCode = this.glCodeControl.value;
        this.order.erpSync.vendorCode = this.vendorCodeControl.value;
        this.order.status.value = this.statusControl.value;
        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.validationChanged.emit({ isFormValid: this.orderForm.valid });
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
    this.shippingAddressControl.updateValueAndValidity();
    this.billingAddressControl.updateValueAndValidity();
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
