import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import mockData from '../../assets/json/mockdata.json';
import { QuoteAndOrder, QuoteAndOrderDetails } from '@hcworkspace/sxui/quotes-and-orders/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'mep-quotes-and-orders-details',
  templateUrl: './quotes-and-orders-details.component.html',
  styleUrls: ['./quotes-and-orders-details.component.scss'],
  standalone: false,
})
export class QuotesAndOrdersDetailsComponent implements OnInit {
  readonly translationBaseSelector = 'quotesAndOrders.quotesAndOrdersListGrid';
  ordersDetailsListDataSource: DataSource;
  ordersDetailsList: QuoteAndOrderDetails[] = mockData.orderDetailsTableMockData;
  breadcrumbList: Breadcrumb[] = [];
  isDrawerOpen: Boolean = false;
  orderOrQuoteDetails: QuoteAndOrder;
  basePath: string = '/assets/images/';
  contractorNotesMaxLength: number = 500;
  paymentTermsMaxLength: number = 50;
  shipping: number = 0;
  handling: number = 0;
  tax: number = 0;
  subTotal: number = 0;
  orderTotal: number = 0;

  ngOnInit(): void {}

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService
  ) {
    this.assignDatasource(this.ordersDetailsList);
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;

    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }

    this.orderOrQuoteDetails = this.router.getCurrentNavigation()?.extras?.state?.data;

    if (!this.orderOrQuoteDetails) {
      this.orderOrQuoteDetails = JSON.parse(localStorage.getItem('orderOrQuoteDetails'));
    }
  }

  getDetailsViewTitle() {
    const requestType: string = this.orderOrQuoteDetails.requestType;
    if (requestType === 'Order') {
      return this.translocoService?.translate(`quotesAndOrders.quotesAndOrdersListGrid.orderDetails`);
    } else {
      return this.translocoService?.translate(`quotesAndOrders.quotesAndOrdersListGrid.quoteDetails`);
    }
  }

  NavigateToQuotesAndOrdersGrid() {
    this.router.navigate(['/quotesAndOrders']);
  }

  getDetailsDrawerImg() {
    if (this.isDrawerOpen) {
      return this.basePath + 'drawer-close.svg';
    } else {
      return this.basePath + 'drawer-open.svg';
    }
  }

  onDetailsDrawerIconClick() {
    this.isDrawerOpen = !this.isDrawerOpen;
  }

  onButtonClick(type: string) {
    let message: string;
    switch (type) {
      case 'approve':
        message = this.getTranslatedValue(this.translationBaseSelector + '.approvedSuccessfully');
        break;
      case 'respond':
        message = this.getTranslatedValue(this.translationBaseSelector + '.respondedSuccessfully');
        break;
      case 'decline':
        message = this.getTranslatedValue(this.translationBaseSelector + '.declinedSuccessfully');
        break;
      case 'respondWithChanges':
        message = this.getTranslatedValue(this.translationBaseSelector + '.respondedwithChangesSuccessfully');
        break;
    }
    this.toastService.success(message, 'quotesAndOrdersDetailsActionsToastSuccess');
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onConfirmAllPricesButtonClick() {
    const confirmationDialogTitle = this.getTranslatedValue(`${this.translationBaseSelector}.confirmation`);
    const confirmationDialogMessage = this.getTranslatedValue(
      `${this.translationBaseSelector}.confirmAllPricesPopupMessage`
    );
    const confirmationDialogYes = this.getTranslatedValue(`${this.translationBaseSelector}.yesConfirm`);
    const confirmationDialogCancel = this.getTranslatedValue(`${this.translationBaseSelector}.cancel`);

    const dialogOptions = createDialogOptions({
      title: confirmationDialogTitle,
      message: confirmationDialogMessage,
      primaryButtonText: confirmationDialogYes,
      secondaryButtonText: confirmationDialogCancel,
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
        take(1)
      )
      .subscribe(() => {
        const updatedMockData = JSON.parse(JSON.stringify(mockData.orderDetailsTableUpdatedMockData));
        this.assignDatasource(updatedMockData);
      });
  }

  getContractorNotesLength() {
    return `${this.orderOrQuoteDetails?.contractorDetails.notes.length}/${this.contractorNotesMaxLength}`;
  }

  onCellPrepared(e) {
    this.subTotal = parseInt(e.component.getTotalSummaryValue('totalResponsePrice'));
  }

  getOrderTotal() {
    return this.subTotal + this.shipping + this.handling + this.tax;
  }

  assignDatasource(data: QuoteAndOrderDetails[]) {
    this.ordersDetailsListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'upc',
        data: data,
      }),
      requireTotalCount: true,
    });
  }
}
