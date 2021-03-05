import { custom } from 'devextreme/ui/dialog';
import { Component, OnInit } from '@angular/core';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { parse, toDate, isValid } from 'date-fns';

type dateFnsType = { isValid: Function; parse: Function; toDate: Function };
@Component({
  selector: 'hcworkspace-purchase-orders',
  templateUrl: './purchase-orders.component.html',
  styleUrls: ['./purchase-orders.component.scss'],
})
export class PurchaseOrdersComponent implements OnInit {
  purchaseOrders$: Observable<PurchaseOrder[]>;
  localizationLanguage = 'en-US';
  dateFns: dateFnsType = { isValid, parse, toDate };
  isPurchaseOrdersPanelOpen: boolean;
  isBusy$: Observable<boolean>;
  selectedPurchaseOrder: PurchaseOrder;

  dateFormatter = {
    formatter: (date) => {
      const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
      const value = new Intl.DateTimeFormat(this.localizationLanguage, options).format(date);
      return value;
    },
    parser: (value) => {
      const date = this.dateFns.parse(value, 's', new Date());
      return this.dateFns.isValid(date) ? this.dateFns.toDate(date) : '';
    },
  };

  constructor(private purchaseOrdersFacade: PurchaseOrdersFacade, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.purchaseOrders$ = this.purchaseOrdersFacade.purchaseOrders$;
    this.localizationLanguage = this.translocoService.getActiveLang();
    this.isBusy$ = this.purchaseOrdersFacade.busySpinnerStatus$;
    this.translateStatus = this.translateStatus.bind(this);
  }

  translateStatus(status) {
    return this.translocoService.translateObject('purchaseOrders.purchaseOrdersPanel.statuses.' + status.value);
  }

  openPurchaseOrdersPanel() {
    this.selectedPurchaseOrder = {
      id: '',
      poNumber: '',
      status: '',
      supplier: '',
      description: '',
      dateRequired: null,
      creationDate: null,
      internalNotes: '',
    };
    this.isPurchaseOrdersPanelOpen = true;
  }

  closePurchaseOrdersPanel() {
    this.isPurchaseOrdersPanelOpen = false;
  }

  onSavePurchaseOrder(purchaseOrder: PurchaseOrder) {
    this.purchaseOrdersFacade.savePurchaseOrder(purchaseOrder);
  }

  openPurchaseOrdersPanelForEdit(tableData) {
    this.selectedPurchaseOrder = tableData.data;
    this.isPurchaseOrdersPanelOpen = true;
  }

  onDDeletePurchaseOrder(purchaseOrderId: string) {
    this.purchaseOrdersFacade.deletePurchaseOrder(purchaseOrderId);
  }

  onDeletePurchaseOrder(purchaseOrderId: string) {
    const result = custom({
      title: this.translocoService.translate('purchaseOrders.deletePurchaseOrder'),
      messageHtml: this.translocoService.translate('purchaseOrders.warningDelete'),
      buttons: [
        {
          text: this.translocoService.translate('purchaseOrders.cancelButton'),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate('purchaseOrders.deleteButton'),
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        // this.safeForDeactivate = true;
        this.purchaseOrdersFacade.deletePurchaseOrder(purchaseOrderId);
      }
    });
  }
}
