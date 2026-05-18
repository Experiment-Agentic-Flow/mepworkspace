import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { StateService } from "../application-services/state.service";
import { ExtractReport as ExtractReportRequest, ExtractTypeEnum, IntegratedDistributor, IntegratedDistributorsFilters, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from "rxjs";
import { TranslocoService } from "@jsverse/transloco";
import { IntegratedDistributorsGridComponent } from "../components/integrated-distributors-grid/integrated-distributors-grid.component";

@Component({
  selector: 'mep-integrated-distributors',
  templateUrl: './integrated-distributors.component.html',
  styleUrl: './integrated-distributors.component.scss',
  standalone: false
})
export class IntegratedDistributorsComponent implements OnInit, OnDestroy {
  @ViewChild('integratedDistributorshGrid') integratedDistributorshGrid: IntegratedDistributorsGridComponent;

  openFilterPanelEvent: EventEmitter<void> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();
  private readonly translationBaseSelector = 'integratedDistributors';

  isLoading: boolean = false;
  isFilterPanelOpen: boolean = false;
  searchValue: string = '';
  integratedDistributors: IntegratedDistributor[] = [];
  filters: IntegratedDistributorsFilters | null = null;
  integratedDistributorsStats = {
    directConnectEnabled: 0,
    isIntegratedForPricing: 0,
    isIntegratedForProcurement: 0,
    transactionalBillingEnabled: 0
  };

  constructor(private stateService: StateService,
    private translocoService: TranslocoService) { }

  ngOnInit(): void {
    const request: ExtractReportRequest = {
      extractType: ExtractTypeEnum.IntegratedDistributors,
      pageNumber: 1,
      pageSize: 1000
    };

    this.stateService.filterIntegratedDistributors(null);
    this.isLoading = true;
    this.stateService.showSpinner()
    this.stateService.extractReport(request);

    this.stateService.integratedDistributorsResults$
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((data: IntegratedDistributor[]) => {
      if ((data && data.length > 0) || this.isLoading === false) {
        this.integratedDistributors = data;
        this.integratedDistributorsStats = this.integratedDistributors.reduce((acc, dist) => {
          if (dist.directConnectEnabled) acc.directConnectEnabled++;
          if (dist.isIntegratedForPricing) acc.isIntegratedForPricing++;
          if (dist.isIntegratedForProcurement) acc.isIntegratedForProcurement++;
          if (dist.transactionalBillingEnabled) acc.transactionalBillingEnabled++;
          return acc;
        }, { directConnectEnabled: 0, isIntegratedForPricing: 0, isIntegratedForProcurement: 0, transactionalBillingEnabled: 0 });
        this.isLoading = false;
        this.stateService.hideSpinner();
      }
    });

    this.stateService.integratedDistributorsFilters$.pipe(takeUntil(this.unsubscribe$)).subscribe(filters => {
      this.filters = filters;
    });

    this.stateService.isExtractReportFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isLoading = false;
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig(this.translocoService.translate(`${this.translationBaseSelector}.failToastMessage`), 'error'));
    });

    this.searchSubject$.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.unsubscribe$)).subscribe(value => {
      if (!this.filters) {
        this.filters = new IntegratedDistributorsFilters();
      }
      this.filters = { ...this.filters, generalCompanyFilter: value };
      this.stateService.filterIntegratedDistributors(this.filters);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  searchChanged(event: any) {
    this.searchSubject$.next(event.target.value);
  }

  onExportClick() {
    this.integratedDistributorshGrid.exportToExcel();
  }

  onFiltersClick() {
    this.openFilterPanelEvent.emit();
  }
};
