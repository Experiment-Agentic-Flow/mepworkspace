import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EstimateDataService, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { of, Subject } from 'rxjs';
import { catchError, filter, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';

@Component({
  selector: 'mep-set-job',
  templateUrl: './set-job.component.html',
  styleUrls: ['./set-job.component.scss'],
  standalone: false,
})
export class SetJobComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private activatedRoute: ActivatedRoute,
    private customerFacade: CustomerFacade,
    private estimateDataService: EstimateDataService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private logger: Logger,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.customerFacade.loaded$.pipe(take(1)).subscribe((loaded) => {
      if (!loaded) {
        this.customerFacade.loadCustomers();
      }
    });

    this.activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        // the user was redirected here from CustomerSelectionGuard to wait
        // for a "setJobActive" SignalR message from desktop
        return;
      }

      this.estimateDataService
        .getEstimateForUsersCustomers(id)
        .pipe(
          catchError(() => {
            this.logger.error(`Failed to get estimate ${id}`);
            return of(null as EstimateWithCustomerId);
          })
        )
        .subscribe((estimate) => {
          if (!estimate) {
            this.router.navigate([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
            return;
          }

          this.estimatesFacade.setNextEstimate(estimate);

          if (estimate.customerId) {
            this.selectCustomer(estimate.customerId);
          } else {
            this.router.navigate([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
          }
        });
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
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
