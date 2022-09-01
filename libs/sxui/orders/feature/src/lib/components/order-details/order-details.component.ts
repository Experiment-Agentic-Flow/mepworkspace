import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  @Output() orderDetailsChanged = new EventEmitter();
  @Output() orderEmailToSupplierCheckChanged = new EventEmitter<boolean>();
  @Output() orderRequiredDetailsValidationChanged = new EventEmitter<boolean>();

  contacts$ = of([]);
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderViewModel>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;

  private unsubscribe$ = new Subject();

  get internalNotesControl() {
    return this.orderForm?.get('internalNotes');
  }

  get isEmailToSupplierControl() {
    return this.orderForm?.get('isEmailToSupplier');
  }

  constructor(
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupOrderStatuses();
    });

    this.setupOrderForm();

    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.order = cloneDeep(order);
        this.resetForm();
      });
  }

  onSelectedContactsChange(event) {
    const contactEmails = event.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    const contactEmailsControl = this.orderForm.get('contactEmails');
    contactEmailsControl.markAsDirty();
    contactEmailsControl.setValue(contactEmails);
  }

  onIsEmailToSupplierCheckChange(event) {
    this.orderEmailToSupplierCheckChanged.emit(event.value);
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    return isEmpty ? { required: true } : null;
  }

  private setupOrderStatuses() {
    this.orderStatuses = [
      {
        key: OrderStatusEnum.Draft,
        translation: this.translocoService.translateObject('orders.orderStatuses.draft'),
      },
      {
        key: OrderStatusEnum.Submitted,
        translation: this.translocoService.translateObject('orders.orderStatuses.submitted'),
      },
      {
        key: OrderStatusEnum.Ordered,
        translation: this.translocoService.translateObject('orders.orderStatuses.ordered'),
      },
      {
        key: OrderStatusEnum.Declined,
        translation: this.translocoService.translateObject('orders.orderStatuses.declined'),
      },
    ];
  }

  private setupOrderForm() {
    this.orderForm = this.formBuilder.group({
      status: null,
      isEmailToSupplier: false,
      contactEmails: [[], [this.contactEmailsValidator]],
      requiredByDate: [null, Validators.required],
      shippingAddress: [null, [this.whitespaceValidator]],
      internalNotes: null,
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.orderDetailsChanged.emit();
      });

    this.orderForm.statusChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.orderRequiredDetailsValidationChanged.emit(this.orderForm.valid);
      });
  }

  private resetForm() {
    this.contactSelectComponent?.clearSelectedContacts();
    this.orderForm.reset({
      status: this.order.status,
      isEmailToSupplier: this.order.isEmailToSupplier,
      contactEmails: this.order.contactEmails,
      requiredByDate: this.order.requiredByDate,
      shippingAddress: this.order.shippingAddress,
      internalNotes: this.order.internalNotes,
    });
  }

  getTranslationString(order) {
    switch (OrderStatusEnum[order]) {
      case OrderStatusEnum.Draft:
        return 'orderStatuses.draft';
      case OrderStatusEnum.Submitted:
        return 'orderStatuses.submitted';
      case OrderStatusEnum.Ordered:
        return 'orderStatuses.ordered';
      case OrderStatusEnum.Declined:
        return 'orderStatuses.declined';
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
