import { Component, OnInit } from '@angular/core';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';

@Component({
  selector: 'mep-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit {
  trialExpired$ = this.appApi.trialExpired$;
  constructor(private appApi : MepLicenseApi) { }
  ngOnInit() {
  }
}
