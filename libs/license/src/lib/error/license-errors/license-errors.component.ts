import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit {
  trialExpired$ = this.licenseFacade.trialExpired$;
  constructor(private licenseFacade: LicenseFacade) { }
  ngOnInit() {
  }
}
