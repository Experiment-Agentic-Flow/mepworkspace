import { Component, OnInit } from '@angular/core';
import { SummariesFacade } from '@hcworkspace/twine-persist';

@Component({
  selector: 'twn-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  summaries = null;

  constructor(private summariesFacade: SummariesFacade) { }

  ngOnInit() {
    this.summaries = this.summariesFacade.allSummaries$;

    this.summariesFacade.loadAllSummaries();
  }

  onSummaryEvent(event){
    console.log(event);
  }

}
