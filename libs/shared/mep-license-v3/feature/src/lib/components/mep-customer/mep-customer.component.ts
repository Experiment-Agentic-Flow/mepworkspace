import { takeWhile } from 'rxjs/operators';
import { Component, OnInit } from '@angular/core';
import { LicenseType } from 'libs/shared/mep-license-v3/data-access/src/lib/models/license-type.enum';
import { Observable } from 'rxjs';
import { Customer, LicenseService } from '@hcworkspace/shared/mep-license-v3/data-access';
import { License } from 'libs/shared/mep-license-v3/data-access/src/lib/models/license.model';
import { TrimbleLicense } from 'libs/shared/mep-license-v3/data-access/src/lib/models/trimble-license.model';

@Component({
  selector: 'mep-customer',
  templateUrl: './mep-customer.component.html',
  styleUrls: ['./mep-customer.component.css']
})
export class MepCustomerComponent implements OnInit {

  customers$: Observable<Customer[]>;
  trimbleLicense: TrimbleLicense;
  isAlive: boolean = true;

  constructor(private licenseService: LicenseService) {
    this.customers$ = this.licenseService.getCustomers("FEA-MEP-CORE", LicenseType.EmsNamed)
      .pipe(
        takeWhile(() => this.isAlive));
  }

  ngOnInit(): void { }

  onCustomerSelected(customer: Customer): void {
    const license: License = {
      licenseType: LicenseType.EmsNamed,
      deviceId: '0',
      accountId: customer.id,
      coreFeature: 'FEA-MEP-CORE'
    }

    this.licenseService.checkoutLicense(license).subscribe((trimbleLicense: TrimbleLicense) => {
      this.trimbleLicense = trimbleLicense;
    });
  }
}

