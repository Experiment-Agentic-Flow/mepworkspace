import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EstimateDataService, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Subject } from 'rxjs';
import { filter, take, takeUntil, withLatestFrom } from 'rxjs/operators';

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
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade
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
        this.estimatesFacade.selectNextEstimate(estimate);
        if (estimate.customerId) {
          this.selectCustomer(estimate.customerId);
        } else {
          // TODO: HON-14126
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
