import { Component, OnInit } from "@angular/core";
import { SummaryFacade } from "../+state/summary.facade";

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
})
export class SummaryComponent implements OnInit {

  constructor(private summaryFacade: SummaryFacade) {
    
  }

  ngOnInit() {
    
  }
}