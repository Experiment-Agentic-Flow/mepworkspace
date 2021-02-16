import { PurchaseOrder } from './../../../../data-access/src/lib/models/purchase-order';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { parse, toDate, isValid } from 'date-fns';

type dateFnsType = { isValid: Function; parse: Function; toDate: Function };
@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit, OnChanges, AfterViewInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Input('selectedPurchaseOrder') public selectedPurchaseOrder: PurchaseOrder;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();

  purchaseOrderForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  isEdit = false;
  dateFns: dateFnsType = { isValid, parse, toDate };

  @ViewChild('purchaseOrdersPanelTitle', { static: false }) purchaseOrderPanelTitle: ElementRef;
  @ViewChild('purchaseOrdersOkButton', { static: false }) purchaseOrderOkButton: ElementRef;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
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

  ngAfterViewInit(): void {
    this.purchaseOrderPanelTitle.nativeElement.textContent = this.translocoService.translate(
      'purchaseOrders.purchaseOrdersPanel.panelTitleCreate'
    );
    this.purchaseOrderOkButton.nativeElement.textContent = this.translocoService.translate(
      'purchaseOrders.purchaseOrdersPanel.cancelButton'
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedPurchaseOrder']) {
      if (this.selectedPurchaseOrder) {
        this.refreshSidePanel();
      }
    }
  }

  get formattedCreationDate() {
    const creationDate = this.purchaseOrderForm.get('creationDate').value;

    return this.formatter(creationDate);
  }

  refreshSidePanel = () => {
    if (this.selectedPurchaseOrder.id) {
      this.purchaseOrderForm.get('purchaseOrderNumber').setValue(this.selectedPurchaseOrder.poNumber);
      this.purchaseOrderForm.get('status').setValue(this.selectedPurchaseOrder.status);
      this.purchaseOrderForm.get('description').setValue(this.selectedPurchaseOrder.description);
      this.purchaseOrderForm.get('internalNotes').setValue('');
      this.purchaseOrderForm.get('creationDate').setValue(this.selectedPurchaseOrder.creationDate);

      this.currentStatus = this.statuses.filter((status) => status.type === this.selectedPurchaseOrder.status)[0];
      this.isEdit = true;

      this.purchaseOrderPanelTitle.nativeElement.textContent = this.translocoService.translate(
        'purchaseOrders.purchaseOrdersPanel.panelTitleEdit'
      );
      this.purchaseOrderOkButton.nativeElement.textContent = this.translocoService.translate(
        'purchaseOrders.purchaseOrdersPanel.saveButton'
      );
    } else {
      this.purchaseOrderForm.get('purchaseOrderNumber').setValue('');
      this.purchaseOrderForm.get('status').setValue('');
      this.purchaseOrderForm.get('description').setValue('');
      this.purchaseOrderForm.get('internalNotes').setValue('');
      this.purchaseOrderForm.get('creationDate').setValue('');

      this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
      this.isEdit = false;

      this.purchaseOrderPanelTitle.nativeElement.textContent = this.translocoService.translate(
        'purchaseOrders.purchaseOrdersPanel.panelTitleCreate'
      );
      this.purchaseOrderOkButton.nativeElement.textContent = this.translocoService.translate(
        'purchaseOrders.purchaseOrdersPanel.createButton'
      );
    }
  };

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
