import { MepLicenseApi } from './../publicapi/MepLicenseApi'
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile, filter, first } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { MepFeatureApi } from '@hcworkspace/mepfeature';

@Component({
  selector: 'mep-mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.scss']
})
export class MepCustomerComponent implements OnInit, OnDestroy {
  alive = true;
  customers: Customer[];
  customers$ = this.appApi.allCustomer$;
  selectedCustomer$ = this.appApi.selectedCustomer$;

  constructor(private appApi : MepLicenseApi, private mepFeatureAPI: MepFeatureApi) {
    this.onValueChanged = this.onValueChanged.bind(this);

    this.appApi.allCustomer$.pipe(
      takeWhile(() => this.alive),
      filter(x => x.length > 0),
      watch('mep customers', 10),
      first()
    ).subscribe(
      data => {
        this.customers = data;
      }
    );

    this.loadFlagsNotRegionDependent();
  }

  onValueChanged(e) {
    const customer: Customer = e.value;
    this.appApi.selectCustomer(customer);
  }

  ngOnInit() {
    this.appApi.customerCount$.pipe(
      watch('customer component checking count', 360),
      takeWhile(() => this.alive)

    ).subscribe(count => {
      if (count === 0) {
        this.appApi.requestTrial();
      }
    });
  }
  ngOnDestroy() {
    this.alive = false;
  }

  private loadFlagsNotRegionDependent() {
    this.appApi.featureFlagsLoaded$.subscribe(loaded => {
      if (!loaded) {
        this.mepFeatureAPI.fetchFeatureFlags();
      }
    });
  }
}
