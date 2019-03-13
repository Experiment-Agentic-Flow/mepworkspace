import { Component, OnInit } from '@angular/core';
import { SummaryFacade } from '../../+state/summary.facade';

@Component({
  selector: 'mep-items-from-takeoff',
  templateUrl: './items-from-takeoff.component.html',
  styleUrls: ['./items-from-takeoff.component.scss']
})
export class ItemsFromTakeoffComponent implements OnInit {
  quotedItems = this.summaryFacade.quotedItems$;

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
  }

}
