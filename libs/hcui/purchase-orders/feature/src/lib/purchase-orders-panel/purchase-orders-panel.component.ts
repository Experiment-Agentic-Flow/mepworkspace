import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Site, Contact, PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit {
  private currentSelectedPurchaseOrder: PurchaseOrder;

  @Input() isSpinnerVisible: boolean;
  @Input() isPanelOpen: boolean;
  @Input() sites: Site[];
  @Input() contacts$: Observable<Contact[]>;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();
  @Output() public savePurchaseOrder = new EventEmitter<PurchaseOrder>();
  @Output() public deletePurchaseOrder = new EventEmitter<string>();
  public selectedContact: Contact;
  public selectedSite: Site;

  @Input('selectedPurchaseOrder') set selectedPurchaseOrder(value: PurchaseOrder) {
    this.currentSelectedPurchaseOrder = value;

    if (this.isPanelOpen) {
      this.onOpenPanel();
    }
  }
  get selectedPurchaseOrder(): PurchaseOrder {
    return this.currentSelectedPurchaseOrder;
  }

  purchaseOrderForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  isEdit = false;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.initForm();
  }

  onSubmit() {
    const purchaseOrder: PurchaseOrder = {
      id: this.currentSelectedPurchaseOrder.id,
      poNumber: this.getTrimmedFormValue('purchaseOrderNumber'),
      status: this.currentStatus.type.trim(),
      description: this.getTrimmedFormValue('description'),
      supplier: this.getSupplierFormattedName(this.getObjectFromArray(this.getFormValue('contact'))),
      dateRequired: this.getFormValue('dateRequired'),
      creationDate: this.currentSelectedPurchaseOrder.id ? this.currentSelectedPurchaseOrder.creationDate : new Date(),
      internalNotes: this.getTrimmedFormValue('internalNotes'),
      externalNotes: this.getTrimmedFormValue('externalNotes'),
      contact: this.getObjectFromArray(this.getFormValue('contact')),
      site: this.getObjectFromArray(this.getFormValue('site')),
    };

    this.savePurchaseOrder.emit(purchaseOrder);
    this.onClosePanel();
  }

  getObjectFromArray(value: any[]) {
    // For Contact and Site data we expect an array with a single element
    // due to the way the selectors are used
    if (value && value.length) {
      return value[0];
    }
    return null;
  }

  getFormValue(formControl: string) {
    return this.purchaseOrderForm.get(formControl).value ? this.purchaseOrderForm.get(formControl).value : null;
  }

  getTrimmedFormValue(formControl: string) {
    return this.purchaseOrderForm.get(formControl).value ? this.purchaseOrderForm.get(formControl).value.trim() : '';
  }

  getSupplierFormattedName(contact: Contact): string {
    if (contact) {
      const firstName = contact.firstName ? contact.firstName.trim() : '';
      const lastName = contact.lastName ? contact.lastName.trim() : '';
      const company = contact.company ? contact.company.trim() : '';

      if (firstName === '' && lastName === '' && company === '') {
        return contact.email ? contact.email.trim() : '';
      }

      const fullName = [firstName, lastName].join(' ').trim();
      const formattedName = company ? `${fullName} (${company})` : fullName;

      return formattedName;
    } else {
      return '';
    }
  }

  onDelete() {
    this.deletePurchaseOrder.emit(this.currentSelectedPurchaseOrder.id);
  }

  initForm() {
    this.purchaseOrderForm = this.formBuilder.group({
      purchaseOrderNumber: '',
      status: '',
      description: '',
      internalNotes: '',
      creationDate: '',
      contact: [],
      dateRequired: '',
      site: [],
      externalNotes: '',
    });

    this.statuses = Object.entries(
      this.translocoService.translateObject('purchaseOrders.purchaseOrdersPanel.statuses')
    ).map(([key, value]) => ({
      type: key,
      name: value,
    }));
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
  }

  get formattedCreationDate() {
    const creationDate = this.currentSelectedPurchaseOrder.creationDate;
    if (creationDate) {
      return this.formatter(creationDate);
    } else {
      return '';
    }
  }

  onOpenPanel() {
    const newFormValues = {
      purchaseOrderNumber: this.currentSelectedPurchaseOrder.poNumber,
      status: this.currentSelectedPurchaseOrder.status,
      description: this.currentSelectedPurchaseOrder.description,
      internalNotes: this.currentSelectedPurchaseOrder.internalNotes,
      creationDate: this.currentSelectedPurchaseOrder.creationDate,
      contact: [this.currentSelectedPurchaseOrder.contact],
      dateRequired: this.currentSelectedPurchaseOrder.dateRequired,
      site: [this.currentSelectedPurchaseOrder.site],
      externalNotes: this.currentSelectedPurchaseOrder.externalNotes,
    };
    this.purchaseOrderForm.patchValue(newFormValues);
    this.showInformationForSupplier();
    if (this.currentSelectedPurchaseOrder.id) {
      this.currentStatus = this.statuses.filter(
        (status) => status.type === this.currentSelectedPurchaseOrder.status
      )[0];
      this.isEdit = true;
    } else {
      this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
      this.isEdit = false;
    }
  }

  showInformationForSupplier() {
    this.selectedContact = { ...this.currentSelectedPurchaseOrder.contact };
    this.selectedSite = { ...this.currentSelectedPurchaseOrder.site };
  }

  onClosePanel() {
    this.closePurchaseOrdersPanel.emit('close');
  }

  onStatusChanged(event) {
    this.currentStatus = event;
    this.purchaseOrderForm.get('status').setValue(this.currentStatus.type);
  }

  formatter = (value) => {
    const date = new Date(value);
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    const valueDate = new Intl.DateTimeFormat(this.translocoService.getActiveLang(), options).format(date);

    return valueDate;
  };
}
