import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();

  purchaseOrderForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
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

  closePanel() {
    this.closePurchaseOrdersPanel.emit('close');
  }

  onStatusChanged(event) {
    this.currentStatus = event;
    this.purchaseOrderForm.get('status').setValue(this.currentStatus.type);
  }
}
