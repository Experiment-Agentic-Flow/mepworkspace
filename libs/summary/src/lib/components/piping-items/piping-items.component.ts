import { Component, OnInit, Input } from "@angular/core";
import DataSource from 'devextreme/data/data_source';
import { SummaryFacade } from "../../+state/summary.facade";

@Component({
  selector: 'mep-piping-items',
  templateUrl: './piping-items.component.html',
})
export class PipingItemsComponent implements OnInit {

  @Input()
  private dataSource;
  constructor(private summaryFacade: SummaryFacade) { }
  
  ngOnInit() {
    this.dataSource=this.summaryFacade.pipingItems$;
  }
}