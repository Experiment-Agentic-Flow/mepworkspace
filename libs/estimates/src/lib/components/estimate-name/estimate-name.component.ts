import { Component, OnInit } from '@angular/core';
import { EstimatesFacade, Estimate } from '@hcworkspace/persist';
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
