import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';


@Component({
  selector: 'mep-estimate-name',
  templateUrl: './estimate-name.component.html',
  styleUrls: ['./estimate-name.component.css']
})
export class EstimateNameComponent implements OnInit {
  estimateName$: Observable<string>;

  constructor(estimatesFacade: EstimatesFacade) {
    // @ts-ignore
    this.estimateName$ = estimatesFacade.selectedEstimates$.pipe(filter(Boolean), map(estimate => estimate.name));
  }

  ngOnInit() {
  }
}
