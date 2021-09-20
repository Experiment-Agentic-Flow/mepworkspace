import { takeWhile } from 'rxjs/operators';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { LicenseType } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/license-type.enum';
import { Observable } from 'rxjs';
import { Customer, LicenseService } from '@hcworkspace/shared/mep-license-v3/data-access';
import { License } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/license.model';
import { TrimbleLicense } from 'libs/shared/mep-license-v3/data-access/src/lib/+state/license/trimble-license.model';

@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.css']
})
export class MepCustomerComponent implements OnInit, OnDestroy {

  @Input() coreFeature: string;
  @Input() licenseType: LicenseType;

  customers$: Observable<Customer[]>;
  trimbleLicense: TrimbleLicense;
  isAlive: boolean = true;

  constructor(private licenseService: LicenseService) { }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  ngOnInit(): void {
    // this.customers$ = this.licenseService.getCustomers(this.coreFeature, this.licenseType)
    //   .pipe(
    //     takeWhile(() => this.isAlive));
  }

  onCustomerSelected(customer: Customer): void {
    const license: License = {
      licenseType: LicenseType.EmsNamed,
      deviceId: '0',
      accountId: customer.id,
      coreFeature: this.coreFeature
    }

    this.licenseService.checkoutLicense(license).subscribe((trimbleLicense: TrimbleLicense) => {
      this.trimbleLicense = trimbleLicense;
    });
  }
}

