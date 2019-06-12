import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-trial-license',
  templateUrl: './trial-license.component.html',
  styleUrls: ['./trial-license.component.scss']
})
export class TrialLicenseComponent implements OnInit {

  popupVisible = false;
  requestCancelled = false;
  trialRequestSucceeded$ = this.licenseService.trialRequestSucceeded$;

  constructor(private licenseService: LicenseFacade) { }

  ngOnInit() {
    this.popupVisible = true;
  }

  cancel(e) {
    this.popupVisible = false;
    this.requestCancelled = true;
  }

  request(e) {
    this.popupVisible = false;
    this.licenseService.requestTrial();
  }


}
