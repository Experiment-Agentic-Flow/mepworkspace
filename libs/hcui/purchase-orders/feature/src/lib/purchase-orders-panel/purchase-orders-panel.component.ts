import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit {
  private panelSelectedPurchaseOrder: PurchaseOrder;

  @Input() isSpinnerVisible$: Observable<boolean>;
  @Input() isPanelOpen: boolean;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();
  @Output() public savePurchaseOrder = new EventEmitter<PurchaseOrder>();
  @Output() public deletePurchaseOrder = new EventEmitter<string>();

  @Input('selectedPurchaseOrder') set selectedPurchaseOrder(value: PurchaseOrder) {
    this.panelSelectedPurchaseOrder = value;

    if (this.isPanelOpen) {
      this.onOpenPanel();
    }
  }
  get selectedPurchaseOrder(): PurchaseOrder {
    return this.panelSelectedPurchaseOrder;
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
      id: this.panelSelectedPurchaseOrder.id,
      poNumber: this.purchaseOrderForm.get('purchaseOrderNumber').value.trim(),
      status: this.currentStatus.type.trim(),
      description: this.purchaseOrderForm.get('description').value.trim(),
      supplier: this.panelSelectedPurchaseOrder.supplier,
      dateRequired: this.panelSelectedPurchaseOrder.dateRequired,
      creationDate: this.panelSelectedPurchaseOrder.id ? this.panelSelectedPurchaseOrder.creationDate : new Date(),
      internalNotes: this.purchaseOrderForm.get('internalNotes').value.trim(),
    };

    this.savePurchaseOrder.emit(purchaseOrder);
    this.closePanel();
  }

  onDelete() {
    this.deletePurchaseOrder.emit(this.panelSelectedPurchaseOrder.id);
  }

  initForm() {
    this.purchaseOrderForm = this.formBuilder.group({
      purchaseOrderNumber: '',
      status: '',
      description: '',
      internalNotes: '',
      creationDate: '',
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
    const creationDate = this.panelSelectedPurchaseOrder.creationDate;
    if (creationDate) {
      return this.formatter(creationDate);
    } else {
      return '';
    }
  }

  onOpenPanel() {
    const newFormValues = {
      purchaseOrderNumber: this.panelSelectedPurchaseOrder.poNumber,
      status: this.panelSelectedPurchaseOrder.status,
      description: this.panelSelectedPurchaseOrder.description,
      internalNotes: this.panelSelectedPurchaseOrder.internalNotes,
      creationDate: this.panelSelectedPurchaseOrder.creationDate,
    };
    this.purchaseOrderForm.patchValue(newFormValues);
    if (this.panelSelectedPurchaseOrder.id) {
      this.currentStatus = this.statuses.filter((status) => status.type === this.panelSelectedPurchaseOrder.status)[0];
      this.isEdit = true;
    } else {
      this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
      this.isEdit = false;
    }
  }

  closePanel() {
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
