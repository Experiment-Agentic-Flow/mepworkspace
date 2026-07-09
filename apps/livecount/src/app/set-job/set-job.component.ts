import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { firstValueFrom, of } from 'rxjs';
import { catchError, debounceTime, filter, take, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-set-job',
  templateUrl: './set-job.component.html',
  styleUrls: ['./set-job.component.scss'],
  standalone: false,
})
export class SetJobComponent {
  constructor(
    private activatedRoute: ActivatedRoute,
    private customerFacade: CustomerFacade,
    private estimateDataService: EstimateDataService,
    private licenseFacade: LicenseFacade,
    private livecountJobsFacade: LivecountJobsFacade,
    private livecountMessageApi: LiveCountMessageApi,
    private logger: Logger,
    private router: Router
  ) {
    this.customerFacade.loaded$.pipe(take(1)).subscribe((loaded) => {
      if (!loaded) {
        this.customerFacade.loadCustomers();
      }
    });

    this.activatedRoute.paramMap.pipe(takeUntilDestroyed(), debounceTime(100)).subscribe(async (params) => {
      const jobId = params.get('id');
      if (!jobId) {
        // the user was redirected here from CustomerSelectionGuard to wait
        // for a "setJobActive" SignalR message from desktop
        return;
      }

      const job = await this.getJob(jobId);
      if (!job) {
        this.router.navigate([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
        return;
      }

      const { subJobId, subJobName } = this.activatedRoute.snapshot.queryParams;
      this.livecountJobsFacade.setPendingJobToSelect(job, subJobId, subJobName);

      if (job.customerId) {
        this.selectCustomer(job.customerId);
      } else {
        this.router.navigate([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
      }
    });

    this.livecountMessageApi.setLoginStabilized(true);
  }

  private getJob(jobId: string) {
    return firstValueFrom(
      this.estimateDataService.getEstimateForUsersCustomers(jobId).pipe(
        catchError((error) => {
          this.logger.error(`Failed to get job ${jobId}`, error);
          return of(null as EstimateWithCustomerId);
        })
      )
    );
  }

  private selectCustomer(customerToSelectId: string) {
    this.customerFacade.allCustomer$
      .pipe(
        filter((customers) => customers?.length > 0),
        withLatestFrom(this.customerFacade.customer$),
        take(1)
      )
      .subscribe(([customers, alreadySelectedCustomer]) => {
        const customerToSelect = customers.find((customer) => customer.accountId === customerToSelectId);
        if (!customerToSelect) {
          return;
        }

        const reselected = this.tryReselectCustomer(customerToSelect, alreadySelectedCustomer);
        if (reselected) {
          return;
        }

        this.licenseFacade.newCustomerSelection(customerToSelect);
      });
  }

  private tryReselectCustomer(customerToSelect: Customer, alreadySelectedCustomer: Customer) {
    if (!alreadySelectedCustomer || alreadySelectedCustomer.accountId !== customerToSelect.accountId) {
      return false;
    }

    this.licenseFacade.license$.pipe(take(1)).subscribe((license) => {
      if (!license) {
        this.licenseFacade.newCustomerSelection(customerToSelect);
      } else {
        this.licenseFacade.sameCustomerSelection();
      }
    });

    return true;
  }
}
