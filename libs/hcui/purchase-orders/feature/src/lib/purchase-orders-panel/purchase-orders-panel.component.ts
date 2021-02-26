import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Input() sites$: Observable<Site[]>;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();
  @Output() public savePurchaseOrder = new EventEmitter<PurchaseOrder>();

  purchaseOrderForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };


  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  onSubmit() {
    const purchaseOrder: PurchaseOrder = {
      id: '',
      poNumber: this.purchaseOrderForm.get('purchaseOrderNumber').value.trim(),
      status: this.currentStatus.type.trim(),
      description: this.purchaseOrderForm.get('description').value.trim(),
      supplier: '',
      dateRequired: null,
      creationDate: new Date(),
      internalNotes: this.purchaseOrderForm.get('internalNotes').value.trim(),
    };
    this.savePurchaseOrder.emit(purchaseOrder);
    this.closePanel();
  }

  onOpenPanel(){
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
    this.purchaseOrderForm.get('purchaseOrderNumber').setValue('');
    this.purchaseOrderForm.get('description').setValue('');
    this.purchaseOrderForm.get('internalNotes').setValue('');
  }

  closePanel() {
    this.closePurchaseOrdersPanel.emit('close');
  }

  initForm() {
    this.purchaseOrderForm = this.formBuilder.group({
      purchaseOrderNumber: '',
      status: '',
      description: '',
      internalNotes: '',
    });

    this.statuses = Object.entries(
      this.translocoService.translateObject('purchaseOrders.purchaseOrdersPanel.statuses')
    ).map(([key, value]) => ({
      type: key,
      name: value,
    }));
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
  }

  onStatusChanged(event) {
    this.currentStatus = event;
    this.purchaseOrderForm.get('status').setValue(this.currentStatus.type);
  }

  onSelectedSitesChange(event) {

  }
  onCreateNewSite(event) {

  }
}
