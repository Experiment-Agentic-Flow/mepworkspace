import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { StateService } from "../application-services/state.service";
import { ExtractReport as ExtractReportRequest, ExtractTypeEnum, IntegratedDistributor, IntegratedDistributorsFilters, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { debounceTime, distinctUntilChanged, Subject, takeUntil, tap } from "rxjs";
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

  private unsubscribe$ = new Subject<void>();
  private searchSubject = new Subject<string>();
  private readonly translationBaseSelector = 'integratedDistributors';

  isLoading: boolean = false;
  searchFormGroup: FormGroup;
  integratedDistributors: IntegratedDistributor[] = [];
  integratedDistributorsStats = {
    directConnectEnabled: 0,
    isIntegratedForPricing: 0,
    isIntegratedForProcurement: 0,
    transactionalBillingEnabled: 0
  };

  get companyControl() {
    return this.searchFormGroup?.get("company");
  }

  constructor(private stateService: StateService,
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService) { }

  ngOnInit(): void {
    this.setupForm();
    const request: ExtractReportRequest = {
      extractType: ExtractTypeEnum.IntegratedDistributors,
      pageNumber: 1,
      pageSize: 1000
    };

    this.stateService.filterIntegratedDistributors(null);
    this.isLoading = true;
    this.stateService.showSpinner()
    this.stateService.extractReport(request);

    this.stateService.integratedDistributorsResult$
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

    this.stateService.isExtractReportFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isLoading = false;
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig(this.translocoService.translate(`${this.translationBaseSelector}.failToastMessage`), 'error'));
    });

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.unsubscribe$)).subscribe(value => {
      const filters: IntegratedDistributorsFilters = { companyFilter: value };
      this.stateService.filterIntegratedDistributors(filters);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setupForm() {
    this.searchFormGroup = this.formBuilder.group({
      company: [null, Validators.maxLength(100)],
    });
  }

  searchChanged(event: any) {
    const value = event.target.value;
    this.companyControl?.setValue(value);
    this.searchSubject.next(value);
  }

  onExportClick() {
    this.integratedDistributorshGrid.exportToExcel();
  }

  onFilterClick() {

  }
};
