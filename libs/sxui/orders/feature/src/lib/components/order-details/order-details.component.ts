import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { ChangeDetectorRef, Component, EventEmitter, Inject, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { combineLatest, merge, Observable, Subject } from 'rxjs';
import { filter, map, pairwise, take, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderResponse, OrderStatusEnum, PhaseTypeEnum, ProgressStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { OrderStatusService } from '../../services/order-status.service';
import { StateService } from '../../application-services/state.service';
import { MEPToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import isEqual from 'lodash.isequal';
import { CivicAddress, CivicAddressComponent } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { RelationshipResponse, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { of } from 'rxjs';
import { DOCUMENT } from "@angular/common";

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;
  @ViewChild('billing') billingComponent: CivicAddressComponent;
  @ViewChild('shipping') shippingComponent: CivicAddressComponent;

  @Output() detailsChanged = new EventEmitter();
  @Output() validationChanged = new EventEmitter<{ isValid: boolean }>();
  @Output() syncOrderValidationChnaged = new EventEmitter<boolean>();
  @Output() deleteOrder = new EventEmitter();

  orderContacts$: Observable<Partial<Contact>[]>;
  allContacts$: Observable<Partial<Contact>[]>;

  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderResponse>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;
  isOrderReadonly = false;
  isDraft = false;
  isQuote = false;
  enableERPValidation = false;
  sameAddressIsCheck: boolean;
  erpJobCode: string;
  vendorCode: string;
  isChecked: boolean;
  isBillingValid: boolean;
  isDeliveryValid: boolean;
  deliveryMethods: string[];
  tooltipText: string;
  relationships: RelationshipResponse[] = [];
  billingPanelExpanded = true;
  isStatusDisabled: boolean;
  tabs = [];
  isDeliveryActive: boolean = false;
  today = new Date();

  private unsubscribe$ = new Subject<void>();
  private setupTabsCompleted: boolean = false;
  sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  emailToSupplierCheck: EventEmitter<boolean> = new EventEmitter<boolean>();
  sendOrderEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  saveBillingAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  saveDeliveryAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  syncOrderEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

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
  get supplierControl() {
    return this.orderForm?.get('supplier');
  }
  get deliveryMethodControl() {
    return this.orderForm?.get('deliveryMethod');
  }

  isSendSubmitted = false;
  isSyncSubmitted = false;
  isSendToERPEnabled$: Observable<boolean>;
  ordersToolbarItems: MEPToolbarItem[];
  supplierWasChanged = false;
  orderWasSync = false;

  constructor(
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private orderStatusService: OrderStatusService,
    private stateService: StateService,
    private cdref: ChangeDetectorRef,
    @Inject(DOCUMENT) private document: Document,
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
  }

  submit() {
    this.isSendSubmitted = true;

    this.addressesAreValid();
    this.billingPanelExpanded = !this.isBillingValid;
    this.validate();

    this.sendOrderEvent.emit(true);

    let isOrderDetailFormValid = this.order.isDigital ? true : this.contactEmailsControl.valid;
    let areDeliveryDetailsValid = this.isBillingValid && this.isDeliveryValid && this.requiredByDateControl.valid;

    if(!isOrderDetailFormValid || !areDeliveryDetailsValid) {
      this.changeTab(areDeliveryDetailsValid, isOrderDetailFormValid);
    }
  }

  ngOnInit(): void {
    this.setupOrderForm();

    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({ id: email, email: email })) : []))
    );

    this.allContacts$ = this.stateService.contacts$.pipe(
      map(response => response?.items.filter(contact => !this.contactEmailsControl.value?.includes(contact.email))),
      map(filteredContacts => filteredContacts ? filteredContacts.map(contact => ({ id: contact.id, email: contact.email })) : [])
    );

    combineLatest([this.ordersFacade.order$, this.ordersTranslocoLoadService.isTranslationLoaded$])
      .pipe(
        filter(([order, _]) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.order = cloneDeep(order);
        this.checkOrderRequiredByDate(this.order);

        this.addressesAreValid();
        this.addressesAreEqual();

        if(this.order.erpSync.status && this.order.erpSync.status?.value !== ProgressStatusEnum.Failed) {
          this.orderWasSync = true;
        }

        this.isOrderReadonly =
          this.order.isDigital &&
          ( this.order.status.value === OrderStatusEnum.Submitted ||
            this.order.status.value === OrderStatusEnum.Resubmitted ||
            this.order.status.value === OrderStatusEnum.ChangesPending
          );

        this.disableOrderFields();

        this.isDraft = this.order.status.value === OrderStatusEnum.Draft;
        this.isQuote = this.order.phaseType === PhaseTypeEnum.Quote;
        this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
        this.orderForm.patchValue(
          {
            status: this.order.status.value,
            isEmailToSupplier: this.order.isEmailToSupplier,
            contactEmails: this.order.contactEmails,
            requiredByDate: this.order.requiredByDate,
            internalNotes: this.order.internalNotes,
            glCode: this.order.erpSync.glCode,
            vendorCode: this.vendorCode,
            erpJobCode:  this.erpJobCode,
            supplier: this.order.supplierName,
            deliveryMethod: this.order.deliveryMethod
          },
          { emitEvent: false }
        );
        this.setupToolbar();
        if (!this.setupTabsCompleted) {
          this.setupTabs();
          this.setupTabsCompleted = true;
        }

        this.deliveryMethods=[
            this.translocoService.translate('orders.delivery'),
            this.translocoService.translate('orders.pickup')
          ];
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

    this.ordersFacade.isLoadOrderSuccess$.pipe(take(1)).subscribe((response) => {
      this.getErpJobCode(response.orderResponse);
      this.loadRelationships().then((relationships) => {
        this.relationships = relationships;

        if(response.orderResponse.phaseType === PhaseTypeEnum.Quote) {
          this.relationships = this.relationships.filter((relationship) => relationship.status === RelationshipStatus.Approved);
        }

        if(response.orderResponse.phaseType === PhaseTypeEnum.Order && !response.orderResponse.erpSync.vendorCode) {
          this.vendorCode = this.relationships.find((relationship) => relationship.distributor.id === response.orderResponse.supplierId)?.erpVendorCode;
        } else {
          this.vendorCode = response.orderResponse.erpSync.vendorCode;
        }

        if(!this.supplierControl.value && this.isQuote && this.isDraft) {
          this.statusControl.disable();
          this.isStatusDisabled = true;
        }

        if(response.orderResponse.supplierName) {
          this.stateService.loadContacts(1, 100, response.orderResponse.supplierId);
        }
      });
    });
  }

  async loadRelationships(): Promise<RelationshipResponse[]> {
    let relationships: RelationshipResponse[] = [];
    const response = await this.loadRelationshipsByPage();
    relationships = [...response.relationships];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadRelationshipsByPage(index);
      relationships = [...relationships, ...nextPageResponse.relationships];
    }

    return relationships;
  }

  async loadRelationshipsByPage(pageNumber = 1): Promise<{relationships: RelationshipResponse[], totalPages: number}> {
    return new Promise((resolve) => {
      this.stateService.loadRelationships(pageNumber, 100, '');

      this.stateService.relationships$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if(response && response.items && response.totalPages) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  setupTabs() {
    this.tabs = [
      {
        active: true,
        id: this.isQuote ? 'quoteDetailsTab' : 'orderDetailsTab',
        label: this.isQuote ? this.translocoService.translate('orders.quoteDetailsTab') : this.translocoService.translate('orders.orderDetailsTab'),
      },
      {
        active: false,
        id: 'deliveryDetailsTab',
        label: this.translocoService.translate('orders.deliveryDetailsTab'),
      },
    ];
  }

  isDeliveryTabActive(): boolean {
    return this.tabs.find(x => x.active).id === 'deliveryDetailsTab';
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  saveOrder() {
    let isBillingEpmty = this.addressIsEmpty(this.order.billing);
    let isDeliveryEmpty = this.addressIsEmpty(this.order.delivery);

    this.isBillingValid = isBillingEpmty ? true : this.addressIsValid(this.billingComponent.civicAddressForm);
    this.isDeliveryValid = isDeliveryEmpty ? true : this.addressIsValid(this.shippingComponent.civicAddressForm);

    this.saveBillingAddressEvent.emit(this.isBillingValid);
    this.saveDeliveryAddressEvent.emit(this.isDeliveryValid);
  }

  submitSyncRequest() {
    this.enableERPValidation = true;
    this.isSyncSubmitted = true;

    this.order.erpSync.erpJobCode = this.erpJobCodeControl.value;
    this.order.erpSync.vendorCode = this.vendorCodeControl.value;
    this.detailsChanged.emit(this.order);

    this.validateERPFields();
    this.syncOrderEvent.emit(true);

    let isOrderDetailFormValid = this.erpJobCodeControl.valid && this.glCodeControl.valid && this.vendorCodeControl.valid;
    let isDeliveryEmpty = this.addressIsEmpty(this.order.delivery);

    if(isDeliveryEmpty) {
      this.isDeliveryValid = true;
    }

    let areDeliveryDetailsValid = this.isBillingValid && this.isDeliveryValid && this.requiredByDateControl.valid;

    if(!isOrderDetailFormValid || !areDeliveryDetailsValid) {
      this.changeTab(areDeliveryDetailsValid, isOrderDetailFormValid);
    }

    this.syncOrderValidationChnaged.emit(isOrderDetailFormValid && areDeliveryDetailsValid);
    this.enableERPValidation = false;
  }

  onDelete(){
    this.deleteOrder.emit();
  }

  onTabChange(event: any) {
    this.tabs.forEach(x => x.active = false);
    this.tabs.find(x => x.id === event.detail).active = true;

    this.isDeliveryActive = this.isDeliveryTabActive();
  }

  onCivicAddressChanged(event: any, child: CivicAddressComponent) {
    if(this.sameAddressIsCheck) {
      this.order.billing = this.order.delivery = this.billingComponent.civicAddress;
    } else {
      if(child === this.billingComponent) {
        this.order.billing = event.updatedCivicAddress;
      } else {
        this.order.delivery = event.updatedCivicAddress;
      }
    }

    this.ordersFacade.orderDetailsChanged(this.order);
  }

  onStatusChanged(_: any) {
    this.isSendSubmitted = false;
    this.isSyncSubmitted = false;
    this.isDraft = this.order.status.value === OrderStatusEnum.Draft;
    this.syncOrderValidationChnaged.emit(false);
    this.syncOrderEvent.emit(false);
    this.validateERPFields();
    this.validate();
  }

  onSupplierChanged(event: any) {
    this.contactEmailsControl.reset();
    this.stateService.loadContacts(1, 100, this.order.supplierId);

    let isDraftQuote = this.isDraft && this.isQuote;

    switch(true) {
      case event.value && isDraftQuote:
        this.statusControl.enable();
        this.isStatusDisabled = false;
        break;
      case !event.value && isDraftQuote:
        this.statusControl.disable();
        this.isStatusDisabled = true;
        break;
    }
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
    this.orderContacts$ = of(contacts);
    this.contactSelectComponent?.clearSelectedContacts();
  }

  onIsEmailToSupplierCheckChange(e: { value: boolean }) {
    this.emailToSupplierCheck.emit(e.value);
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

  minDateValidator(control: AbstractControl) {
    const value = control?.value;
    const isFutureDate = value < new Date();

    if (isFutureDate === true && this.isFormValidationEnabled()) {
      return { futureDate: true };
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

  addressesAreEqual() {
    let isBillingEpmty = this.addressIsEmpty(this.order.billing);
    let isDeliveryEmpty = this.addressIsEmpty(this.order.delivery);

    this.isChecked = isBillingEpmty && isDeliveryEmpty ? false : isEqual(this.order.billing, this.order.delivery);
  }

  addressesAreValid() {
    this.isBillingValid = this.addressIsValid(this.billingComponent?.civicAddressForm);
    this.isDeliveryValid = this.addressIsValid(this.shippingComponent?.civicAddressForm);
  }

  contactEmailHasValue(): boolean{
    return ((this.order.contactEmails === null || this.order.contactEmails?.length === 0) && this.orderForm.get('isEmailToSupplier').value);
  }

  requiredByDateIsNotInFuture(): boolean{
    return this.orderForm.get('requiredByDate').errors?.futureDate && !this.orderForm.get('requiredByDate').errors?.required && (this.isSendSubmitted || this.isSyncSubmitted)
  }

  isRequiredByDateMissing(): boolean{
    return (this.order.isDigital || !this.isDraft || this.orderForm.get('isEmailToSupplier').value) && this.orderForm.get('requiredByDate').errors?.required
  }

  supplierHasValue(): boolean{
    return ((this.order.supplierName === null || this.order.supplierName?.length === 0) && this.orderForm.get('isEmailToSupplier').value);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private getErpJobCode(order: OrderResponse) {
    let erpJobCode = order?.erpSync?.erpJobCode;

    if(erpJobCode) {
      this.erpJobCode = erpJobCode;
    } else {
      this.stateService.getProject(order.projectId);

      this.stateService.selectedProject$.pipe(
          filter((selectedProject) => selectedProject != null),
          takeUntil(this.unsubscribe$)
        ).subscribe((selectedProject) => {
          this.erpJobCode = (selectedProject as ProcurementProjectResponse)?.procurement?.erpJobCode;
        });
    }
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
      requiredByDate: [null, [this.requiredValidator.bind(this), this.minDateValidator.bind(this)]],
      glCode: [null, [ERPFieldRequiredValidator]],
      vendorCode: [null, [ERPFieldRequiredValidator]],
      erpJobCode: [null, [ERPFieldRequiredValidator, this.maxLenghtValidator.bind(this)]],
      internalNotes: null,
      supplier: [[], [this.requiredValidator.bind(this)]],
      deliveryMethod: null
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        const supplierId = this.relationships.find(x => x.distributor.name === this.supplierControl.value)?.distributor.id;

        this.order.isEmailToSupplier = this.isEmailToSupplierControl.value;
        this.order.contactEmails = this.contactEmailsControl.value;
        this.order.requiredByDate = this.requiredByDateControl.value;
        this.order.internalNotes = this.internalNotesControl.value;
        this.order.erpSync.glCode = this.glCodeControl.value;
        this.order.supplierId = supplierId ?? this.order.supplierId;
        this.order.supplierName = this.supplierControl.value;
        this.order.deliveryMethod = this.deliveryMethodControl.value;
        if(!this.order.isDigital) {
          this.order.status.value = this.statusControl.value;
        }
        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.validationChanged.emit({ isValid: this.orderForm.valid && this.isBillingValid && this.isDeliveryValid });
    });

    this.supplierControl.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.supplierWasChanged = true;
    });
  }

  private setupToolbar(){
    this.ordersToolbarItems = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteOrder',
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map(
            (order) =>
              (order.isDigital && (order.status.value === OrderStatusEnum.Resubmitted ||
              order.status.value === OrderStatusEnum.ChangesPending ||  order.status.value === OrderStatusEnum.Submitted))
          )
        ),
        tooltipText: this.translocoService.translate(this.isQuote? 'orders.deleteQuoteTooltip' : 'orders.deleteOrderTooltip'),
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
      this.supplierControl.updateValueAndValidity();
  }

  private isFormValidationEnabled() {
    var validationEnabled =
      (this.order.status && this.order.status.value !== OrderStatusEnum.Draft) ||
      this.isEmailToSupplierControl?.value ||
      this.order.isDigital;
    return validationEnabled;
  }

  private changeTab(isOrderDeliveryFormValid: boolean, isOrderDetailFormValid: boolean) {
    const selectedTab = !isOrderDeliveryFormValid && isOrderDetailFormValid ? 1 : 0;
    const modusTabs = this.document.querySelector('modus-tabs')?.shadowRoot?.querySelector('.modus-tabs');
    (modusTabs?.children.item(selectedTab) as any)?.click();
    this.tabs.forEach(x => x.active = false);
    this.tabs[selectedTab].active = true;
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

  private addressIsEmpty(civicAddress: CivicAddress): boolean {
    return this.allPropertiesAreNullOrEmpty(civicAddress);
  }

  private addressIsValid(civicAddressForm: FormGroup): boolean {
    return civicAddressForm?.status === "DISABLED" || civicAddressForm?.status !== "INVALID";
  }

  private allPropertiesAreNullOrEmpty(obj: CivicAddress): boolean {
    return Object.values(obj).every((val) => val === '' || val === null || val === undefined);
  }

  private disableOrderFields() {
    if(this.isOrderReadonly) {
      this.requiredByDateControl.disable();
      this.glCodeControl.disable();
      this.vendorCodeControl.disable();
      this.internalNotesControl.disable();
      this.supplierControl.disable();
      this.deliveryMethodControl.disable();
    }
  }

  updateTextOfTooltip(event: any) {
    const selectedItem = event.selectedItem;

    this.tooltipText = selectedItem.name ? selectedItem.name : "";
  }
}
