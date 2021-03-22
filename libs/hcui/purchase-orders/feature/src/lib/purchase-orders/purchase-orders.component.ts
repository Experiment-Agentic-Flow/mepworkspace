import { custom } from 'devextreme/ui/dialog';
import { Component, OnInit } from '@angular/core';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { parse, toDate, isValid } from 'date-fns';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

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
  isPanelOpen$: Observable<boolean>;
  isBusy$: Observable<boolean>;
  selectedPurchaseOrder: PurchaseOrder;
  sites$: Observable<Site[]>;
  contacts$: Observable<Contact[]>;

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

  constructor(
    private purchaseOrdersFacade: PurchaseOrdersFacade,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.purchaseOrders$ = this.purchaseOrdersFacade.purchaseOrders$;
    this.localizationLanguage = this.translocoService.getActiveLang();
    this.isBusy$ = this.purchaseOrdersFacade.busySpinnerStatus$;
    this.translateStatus = this.translateStatus.bind(this);
    this.isPanelOpen$ = this.purchaseOrdersFacade.isPanelOpen$;
    this.stateService.isFeatureSites$.pipe(take(1)).subscribe((isFeatureSites) => {
      if (isFeatureSites) {
        this.purchaseOrdersFacade.loadSites();
        this.sites$ = this.stateService.sites$;
      }
    });

    this.purchaseOrdersFacade.loadContacts();
    this.contacts$ = this.stateService.contacts$;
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
    this.purchaseOrdersFacade.openSliderPanel();
  }

  closePurchaseOrdersPanel() {
    this.purchaseOrdersFacade.closeSliderPanel();
  }

  onSavePurchaseOrder(purchaseOrder: PurchaseOrder) {
    this.purchaseOrdersFacade.savePurchaseOrder(purchaseOrder);
  }

  openPurchaseOrdersPanelForEdit(tableData) {
    this.selectedPurchaseOrder = tableData.data;
    this.purchaseOrdersFacade.openSliderPanel();
  }

  onDeletePurchaseOrder(purchaseOrderId: string) {
    const result = this.customDialog(
      'purchaseOrders.deletePurchaseOrder',
      'purchaseOrders.warningDelete',
      'purchaseOrders.cancelButton',
      'purchaseOrders.deleteButton',
      'modal-delete-button'
    );

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.purchaseOrdersFacade.deletePurchaseOrder(purchaseOrderId);
      }
    });
  }

  private customDialog(
    title: string,
    message: string,
    firstButtonText: string,
    secondButtonText: string,
    cssClasssecondButton: string
  ): any {
    const result = custom({
      title: this.translocoService.translate(title),
      messageHtml: this.translocoService.translate(message),
      buttons: [
        {
          text: this.translocoService.translate(firstButtonText),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate(secondButtonText),
          elementAttr: { class: cssClasssecondButton },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();
    return result;
  }
}
