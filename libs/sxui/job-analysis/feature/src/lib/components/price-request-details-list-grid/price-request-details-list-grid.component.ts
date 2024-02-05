import { AfterContentChecked, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { JobsResponseDataItemModel } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { DxTreeListComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

@Component({
  selector: 'mep-price-request-details-list-grid',
  templateUrl: './price-request-details-list-grid.component.html',
  styleUrls: ['./price-request-details-list-grid.component.scss'],
})
export class PriceRequestDetailsListGridComponent implements OnInit, AfterContentChecked, OnDestroy {
  priceRequestDetailsDataSource: DataSource;
  allowedPageSizes: number[] = [25, 50, 100];
  breadcrumbList: Breadcrumb[] = [];
  isCrossReferencePopUpVisible$: Observable<boolean>;
  @ViewChild('priceRequestDetailTreeListGrid', { static: false }) dataGrid: DxTreeListComponent;
  parentRowsCount: string;
  isBusy = true;
  private readonly unsubscribe = new Subject<void>();
  readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';

  constructor(
    private router: Router,
    private jobAnalysisFacade: JobAnalysisFacade,
    private cdref: ChangeDetectorRef,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
    const translation = this.translocoService.translate(`jobAnalysis.jobAnalysisListGrid.item`);
    this.parentRowsCount = `0 ${translation}`;
  }

  ngOnInit(): void {
    this.isCrossReferencePopUpVisible$ = this.jobAnalysisFacade.isCrossReferencePopUpVisible$;
    this.getJobsByPriceRequestId().then((jobsResponse) => {
      this.priceRequestDetailsDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.mapJobsResponseData(jobsResponse),
        }),
        requireTotalCount: true,
      });
      this.isBusy = false;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  async getJobsByPriceRequestId(): Promise<JobsResponseDataItemModel[]> {
    let jobs: JobsResponseDataItemModel[] = [];
    const response = await this.loadJobs();
    jobs = [...response.data];

    for (let index = 1; jobs.length < response.totalCount; index++) {
      const nextPageResponse = await this.loadJobs(index);
      jobs = jobs.concat(nextPageResponse.data);
    }

    return jobs;
  }

  async loadJobs(
      skip = 0,
  ): Promise<{ data: JobsResponseDataItemModel[]; totalCount: number }> {
    return new Promise((resolve) => {
      this.jobAnalysisFacade.getJobsByPriceRequestId('0cc2ddef-cdf4-4343-bc6e-e98bf3cf6fe3', skip * 100);
      this.jobAnalysisFacade.getJobsByPriceRequestIdErrorMessage$.pipe(takeUntil(this.unsubscribe)).subscribe((errorMessage: string) => {
        if (errorMessage) {
          this.isBusy = false;
          this.toastService.error(this.translocoService.translate(`${this.translationBaseSelector}.loadJobsError`));
          resolve({ data: [], totalCount: 0 });
        }
      });
      this.jobAnalysisFacade.jobs$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if (response && response.data) {
          resolve({ data: response.data, totalCount: response.totalCount });
        }
      });
    });
  }

  mapJobsResponseData(jobsResponseData: JobsResponseDataItemModel[]) {
    return jobsResponseData.map(data => ({
      jobId: data.id,
      id: data.id,
      qty: data.request.quantity,
      reqManufacturer: data.request.manufacturerName,
      reqManufacturerCatalogCode: data.request.manufacturerCatalogCode,
      resManufacturer: data.response.manufacturerName,
      resManufacturerCatalogCode: data.response.manufacturerCatalogCode,
      price: data.response.price,
      uom: data.response.uom,
      matchStatus: data.matchStatus,
      responseStatus: data.responseStatus,
      altItems: data.altItems,
      alt: data.altItems.length,
    }));
  }

  getTranslation(count: number) {
    return count > 1 ? 'items' : 'item';
  }

  onCellPrepared(e) {
    if (e.rowType === 'data' && e.column.dataField === 'alt' && e.row?.node?.children.length > 0) {
      e.cellElement.style.background = e.data.alt > 0 ? '#F1F1F6' : '#fff';
    }
  }

  getParentRowsCount() {
    if (this.dataGrid) {
      const visibleRows = this.dataGrid.instance.getVisibleRows();
      const filteredArray = visibleRows.filter((row) => row.level === 0);
      const count = filteredArray?.length;
      const translation = this.translocoService.translate(
        `jobAnalysis.jobAnalysisListGrid.${this.getTranslation(count)}`
      );
      this.parentRowsCount = `${count} ${translation}`;
    }
  }

  onContentReady() {
    this.getParentRowsCount();
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }
}
