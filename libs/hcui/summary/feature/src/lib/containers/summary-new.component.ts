import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { concatMap, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  EstimateLineItemSummaryService,
  MantaEmailRequestModel,
  QuoteCreateRequestModel,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { PriceUpdateService } from '../services/price-update.service';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss'],
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @Output() canDeactivateChanged = new EventEmitter<any>();
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(SummaryHeaderComponent, { static: true }) header: SummaryHeaderComponent;

  private unsubscribe$ = new Subject();
  private estimateId: string;
  private applicationId = 'hcui';
  public isQuotePanelVisible = false;
  public newQuoteModel: MantaEmailRequestModel;
  selectedItems = [];
  isSupplierPricingEnabled$: Observable<boolean>;
  isBusy = false;
  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private priceUpdateService: PriceUpdateService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private router: Router
  ) {}

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();

    combineLatest([this.stateService.contentViewType$, this.stateService.selectedEstimateId$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([contentViewType, selectedEstimateId]) => {
        let catalogs = [];

        switch (contentViewType) {
          case ContentViewType.UK:
            catalogs = [Catalog.Luckins];
            break;
          case ContentViewType.Swiss:
            catalogs = [Catalog.LuckinsIGH];
            break;
        }

        this.priceUpdateService.checkForPriceUpdate(selectedEstimateId, catalogs);
      });
    this.isSupplierPricingEnabled$ = this.stateService.isSupplierPricingEnabled$;
    this.stateService.selectedEstimateId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((estimateId) => (this.estimateId = estimateId));
  }

  onEmptyValueChanged(property: keyof EstimateLineItem) {
    switch (property) {
      case 'netPrice':
      case 'labor':
      case 'discountMultiplier':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onDownloadBom() {
    this.summaryGrid.downloadBom();
  }

  onRecordsCountChanged(e) {
    this.header.disableDownloadBomButton = e === null || e === 0;
  }

  onHeaderSendQuoteClicked = (e) => {
    if (!this.isQuotePanelVisible) {
      this.initializeNewQuoteModel();
      this.isQuotePanelVisible = true;
    }
  };

  onSelectionChanges(selectedRows: any[]) {
    this.selectedItems = selectedRows;
  }

  onQuotePanelSendQuoteClicked(sendQuoteModel) {
    // Flatten the selected item Ids into a single array
    const itemIds: string[] = [];
    this.selectedItems.forEach((item) => itemIds.push(...item.id));

    combineLatest([this.stateService.selectedCustomer$, this.stateService.selectedEstimate$])
      .pipe(
        take(1),
        map(([customer, estimate]) => {
          const createQuoteModel: QuoteCreateRequestModel = {
            attachments: sendQuoteModel.attachments,
            customerName: customer.accountName,
            dueDate: estimate.dueDate,
            estimateId: estimate.id,
            estimateLineItemIds: itemIds,
            estimateName: estimate.name,
            estimateNumber: estimate.estimateid,
            fromAddress: sendQuoteModel.fromAddress,
            fromName: sendQuoteModel.fromName,
            htmlContent: sendQuoteModel.htmlContent,
            quoteName: sendQuoteModel.subject,
            suppliers: sendQuoteModel.vendors.map((vendor) => ({
              supplierName: vendor.vendorName,
              supplierEmail: vendor.vendorEmail,
            })),
          };
          return createQuoteModel;
        }),
        concatMap((quoteCreateRequest) => this.lineItemSummaryService.createAndSendQuote(quoteCreateRequest))
      )
      .subscribe(
        (result) => {
          this.toastService.success(this.translocoService.translate('newSummary.sendQuote.quoteRequestSuccessMessage'));
          this.summaryGrid.reloadGridData();
        },
        (error) => {
          this.toastService.error(this.translocoService.translate('newSummary.sendQuote.quoteRequestFailedMessage'));
        }
      );

    this.isQuotePanelVisible = false;
  }

  onQuotePanelCloseClicked() {
    this.isQuotePanelVisible = false;
  }

  private initializeNewQuoteModel() {
    this.stateService.sessionToken$
      .pipe(
        take(1),
        map((user) => {
          return <MantaEmailRequestModel>{
            subject: '',
            fromName: user.name,
            fromAddress: user.email,
            vendors: [{ vendorName: '', vendorEmail: '' }],
            htmlContent: null,
            attachments: [],
          };
        })
      )
      .subscribe((quoteModel) => {
        this.newQuoteModel = quoteModel;
      });
  }

  onGetPricesClicked() {
    this.isBusy = true;
    this.stateService.publishItemsForDistributorPricing(
      this.applicationId,
      this.estimateId,
      <PricingItem[]>this.selectedItems.map((item) => ({
        itemId: item.itemId,
        itemDescription: item.itemDescription,
        quantity: item.quantity,
        size: item.sizeString,
        priceLaborUnit: item.priceLaborUnitDisplayValue,
        source: this.mapDistributorPricingItemSource(item.catalog),
        budget: item.priceTotal,
      }))
    );

    this.stateService.isPublishItemsForDistributorPricingSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isBusy = false;
        this.router.navigate(['/summary/pricing']);
      });

    this.stateService.isPublishItemsForDistributorPricingFailure$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.error(this.translocoService.translate('newSummary.pricing.getPriceRequestFailedMessage'));
        this.isBusy = false;
      });
  }

  onCanDeactivateChanged(event) {
    this.canDeactivateChanged.emit(event);
  }

  private mapDistributorPricingItemSource(catalog: Catalog) {
    switch (catalog) {
      case Catalog.BuildingData:
        return 'BuildingData';
      case Catalog.Assemblies:
      case Catalog.TopazNaElectrical:
        return 'TopazId';
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
