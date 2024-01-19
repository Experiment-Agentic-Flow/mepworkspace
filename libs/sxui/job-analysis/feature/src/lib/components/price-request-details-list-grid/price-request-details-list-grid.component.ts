import { AfterContentChecked, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { JobsResponseModel } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Router } from '@angular/router';
import { filter, Observable, Subject, takeUntil } from 'rxjs';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { DxTreeListComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-price-request-details-list-grid',
  templateUrl: './price-request-details-list-grid.component.html',
  styleUrls: ['./price-request-details-list-grid.component.scss'],
})
export class PriceRequestDetailsListGridComponent implements OnInit, AfterContentChecked, OnDestroy {
  priceRequestDetailsDataSource: DataSource;
  breadcrumbList: Breadcrumb[] = [];
  isCrossReferencePopUpVisible$: Observable<boolean>;
  @ViewChild('priceRequestDetailTreeListGrid', { static: false }) dataGrid: DxTreeListComponent;
  parentRowsCount: string;
  private readonly unsubscribe = new Subject<void>();


  constructor(
    private router: Router,
    private jobAnalysisFacade: JobAnalysisFacade,
    private cdref: ChangeDetectorRef,
    private translocoService: TranslocoService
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
    this.getJobsByPriceRequestId();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  getJobsByPriceRequestId(): void {
    this.jobAnalysisFacade.getJobsByPriceRequestId('91024cad-5cdd-444e-a8b8-b834cf85ebec');
    this.jobAnalysisFacade.jobsByPriceRequestId$
        .pipe(
            filter(jobsResponse => !!jobsResponse),
            takeUntil(this.unsubscribe)
        )
        .subscribe(jobsResponse => {
          this.priceRequestDetailsDataSource = new DataSource({
            store: new ArrayStore({
              key: 'id',
              data: this.mapJobsResponseData(jobsResponse),
            }),
            requireTotalCount: true,
          });
        })
  }

  mapJobsResponseData(jobsResponseData: JobsResponseModel) {
    return jobsResponseData.data.map(data => ({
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
