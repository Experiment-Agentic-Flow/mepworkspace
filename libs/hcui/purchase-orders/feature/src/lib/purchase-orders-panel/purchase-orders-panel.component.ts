import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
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
      poNumber: this.purchaseOrderForm.get('purchaseOrderNumber').value.trim(),
      status: this.currentStatus.type.trim(),
      description: this.purchaseOrderForm.get('description').value.trim(),
      supplier: this.currentSelectedPurchaseOrder.supplier,
      dateRequired: this.currentSelectedPurchaseOrder.dateRequired,
      creationDate: this.currentSelectedPurchaseOrder.id ? this.currentSelectedPurchaseOrder.creationDate : new Date(),
      internalNotes: this.purchaseOrderForm.get('internalNotes').value.trim(),
    };

    //TODO: remove log after complete the model and save
    console.log(this.purchaseOrderForm.get('dateRequired').value);
    console.log(this.purchaseOrderForm.get('contact').value);
    console.log(this.purchaseOrderForm.get('externalNotes').value);
    console.log(this.purchaseOrderForm.get('site').value);

    this.savePurchaseOrder.emit(purchaseOrder);
    this.onClosePanel();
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
      contact: null,
      dateRequired: null,
      site: null,
      externalNotes: ''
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
      contact: null, //TODO: change it when update the model
      dateRequired: null,
      site: null,
      externalNotes: ''
    };
    this.purchaseOrderForm.patchValue(newFormValues);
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
