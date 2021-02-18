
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
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { parse, toDate, isValid } from 'date-fns';

type dateFnsType = { isValid: Function; parse: Function; toDate: Function };
@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss'],
})
export class PurchaseOrdersPanelComponent implements OnInit {
  private _selectedPurchaseOrder: PurchaseOrder;

  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();
  @Output() public savePurchaseOrder = new EventEmitter<PurchaseOrder>();
  
  @Input('selectedPurchaseOrder') set selectedPurchaseOrder(value: PurchaseOrder) {
    this._selectedPurchaseOrder = value;
    if (this.isPanelOpen) {
      this.onOpenPanel();
    }
  }
  get selectedPurchaseOrder(): PurchaseOrder {
    return this._selectedPurchaseOrder;
  }

  purchaseOrderForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  isEdit = false;
  dateFns: dateFnsType = { isValid, parse, toDate };

  @ViewChild('purchaseOrdersPanelTitle', { static: false }) purchaseOrderPanelTitle: ElementRef;
  @ViewChild('purchaseOrdersOkButton', { static: false }) purchaseOrderOkButton: ElementRef;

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
    const creationDate = this.purchaseOrderForm.get('creationDate').value;

    return this.formatter(creationDate);
  }

  onOpenPanel() {
    if (this._selectedPurchaseOrder) {
      this.purchaseOrderForm.get('purchaseOrderNumber').setValue(this._selectedPurchaseOrder.poNumber);
      this.purchaseOrderForm.get('status').setValue(this._selectedPurchaseOrder.status);
      this.purchaseOrderForm.get('description').setValue(this._selectedPurchaseOrder.description);
      this.purchaseOrderForm.get('internalNotes').setValue('');
      this.purchaseOrderForm.get('creationDate').setValue(this._selectedPurchaseOrder.creationDate);

      this.currentStatus = this.statuses.filter((status) => status.type === this._selectedPurchaseOrder.status)[0];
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
