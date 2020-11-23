import { Component, OnInit } from "@angular/core";
import { LicenseFacade } from "@hcworkspace/persist";

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html'
})
export class SummaryComponent implements OnInit {
  featureToggleData$ = this.licenseFacade.featureFlagData$;

  constructor(private licenseFacade: LicenseFacade) {
  }

  ngOnInit() {
  }
}
