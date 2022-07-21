import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import cloneDeep from 'lodash/cloneDeep';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { filter, takeUntil } from 'rxjs/operators';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared/contacts/ui';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  @Output() orderDetailsChanged = new EventEmitter(<any>{});

  contacts$: Observable<Contact[]> = of([<any>{ firstName: 'John', lastName: 'Doe', email: 'johndoe@yahooo.com' }]);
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

  get orderDetailsValidationStatus()
  {
    const validationStatus = {
      isEmailToSupplierValid : this.orderForm.get('isEmailToSupplier').value,
      areOtherRequiredFieldValid:
        this.orderForm.get('shippingAddress').valid &&
        this.orderForm.get('requiredByDate').valid &&
        this.orderForm.get('contactEmails').value.length>0,
  };
  return validationStatus;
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
    this.orderDetailsChanged.emit(this.orderDetailsValidationStatus);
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
      contactEmails: [],
      requiredByDate: [null, Validators.required],
      shippingAddress: [null, Validators.required],
      internalNotes: null,
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.orderDetailsChanged.emit(this.orderDetailsValidationStatus);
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
