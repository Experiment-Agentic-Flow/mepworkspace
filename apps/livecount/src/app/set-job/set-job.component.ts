import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EstimateDataService, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';

@Component({
  selector: 'mep-set-job',
  templateUrl: './set-job.component.html',
  styleUrls: ['./set-job.component.scss'],
})
export class SetJobComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject();

  constructor(
    private activatedRoute: ActivatedRoute,
    private customerFacade: CustomerFacade,
    private estimateDataService: EstimateDataService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.customerFacade.loaded$.pipe(take(1)).subscribe((loaded) => {
      if (!loaded) {
        this.customerFacade.loadAll();
      }
    });

    this.activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
      const id = params.get('id');
      this.estimateDataService.getEstimateForUsersCustomers(id).subscribe((estimate) => {
        if (!estimate) {
          return;
        }

        this.licenseFacade.featureFlagData$
          .pipe(
            takeUntil(this.unsubscribe),
            map((data) => {
              return data.LC_BetaTesting;
            })
          )
          .subscribe((betaTestingFF) => {
            if (betaTestingFF && !estimate.name.toLowerCase().startsWith('LiveCount Beta'.toLowerCase())) {
              alert(
                'During the beta testing for the new LiveCount, only jobs whose name starts with "LiveCount Beta" can be opened. Please copy or rename the job if you want to open this job with the new LiveCount.'
              );
            } else {
              this.estimatesFacade.setNextEstimate(estimate);
              if (estimate.customerId) {
                this.selectCustomer(estimate.customerId);
              } else {
                this.router.navigate([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
              }
            }
          });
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
        withLatestFrom(this.customerFacade.selectedCustomer$),
        take(1)
      )
      .subscribe(([customers, alreadySelectedCustomer]) => {
        const customerToSelect = customers.find((customer) => customer.id === customerToSelectId);
        if (!customerToSelect) {
          return;
        }

        if (alreadySelectedCustomer && alreadySelectedCustomer.id === customerToSelect.id) {
          this.licenseFacade.license$.pipe(take(1)).subscribe((license) => {
            if (!license) {
              this.licenseFacade.newCustomerSelection(customerToSelect);
            } else {
              this.licenseFacade.sameCustomerSelection();
            }
          });
        } else {
          this.licenseFacade.newCustomerSelection(customerToSelect);
        }
      });
  }
}
