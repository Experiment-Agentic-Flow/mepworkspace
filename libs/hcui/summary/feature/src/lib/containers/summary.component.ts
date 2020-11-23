import { Component, OnInit } from "@angular/core";
import { Observable } from "rxjs";
import { take } from "rxjs/operators";
import { StateService } from "../application-services/state.service";

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html'
})
export class SummaryComponent implements OnInit {
  isFeatureNewSummary$: Observable<boolean>;

  constructor(stateService: StateService) {
    this.isFeatureNewSummary$ = stateService.isFeatureNewSummary$;

    //!!!
    console.log('SummaryComponent constructor'); //!!!
    console.dir(stateService); //!!!
    // stateService.isFeatureNewSummary$.pipe(
    //   take(1)
    // ).subscribe(isFeatureNewSummary => console.dir(isFeatureNewSummary));
  }

  ngOnInit() {
  }
}
