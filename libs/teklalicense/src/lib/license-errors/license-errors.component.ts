import { Component, OnInit } from '@angular/core';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';

@Component({
  selector: 'tekla-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit {
  getCustomerError$ = this.appApi.customerError$;
  constructor(private appApi : TeklaLicenseApi) { }
  ngOnInit() {
  }
}
