import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
// import { EntitlementFacade } from '../../+state/entitlement.facade';

@Component({
  selector: 'mep-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit {

  // error$ = this.entitlementFacade.error$;

  // constructor(private entitlementFacade: EntitlementFacade) { }
  trialExpired$ = this.licenseFacade.trialExpired$;
  constructor(private licenseFacade: LicenseFacade) { }
  ngOnInit() {
  }

  //please keep
  // navNewTrial(e){
  //   console.log("test trial button");
  //   //window.open('https://ecom-prd.trimblepaas.com/cart/#/anonymous/checkoutsteps/cart', '_blank');
  // }

}
