import { Component, OnInit } from '@angular/core';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';

@Component({
  selector: 'tekla-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit {
  customerClaimAcquired$ = this.appApi.customerClaimAcquired$;
  licenseActive$ = this.appApi.licenseActive$;
  constructor(private appApi : TeklaLicenseApi) { }
  ngOnInit() {
  }
}
