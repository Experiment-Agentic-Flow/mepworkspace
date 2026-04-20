import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { StateService } from "../application-services/state.service";
import { ExtractReport as ExtractReportRequest, ExtractTypeEnum, IntegratedDistributor, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { Subject, takeUntil, tap } from "rxjs";
import { TranslocoService } from "@jsverse/transloco";

@Component({
  selector: 'mep-integrated-distributors',
  templateUrl: './integrated-distributors.component.html',
  styleUrl: './integrated-distributors.component.scss',
  standalone: false
})
export class IntegratedDistributorsComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  
  isLoading: boolean = false;
  searchFormGroup: FormGroup;
  integratedDistributors: IntegratedDistributor[] = [];
  readonly translationBaseSelector = 'integratedDistributors';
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

    this.isLoading = true;
    this.stateService.extractReport(request);

    this.stateService.integratedDistributorsResult$
    .pipe(takeUntil(this.unsubscribe$), tap(() => this.stateService.showSpinner()))
    .subscribe((data: IntegratedDistributor[]) => {
      if (data && data.length > 0) {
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

  onExportClick() {

  }

  onFilterClick() {

  }
};
