import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'twn-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss']
})
export class SummaryComponent implements OnInit {

  @Input() summaries=null;
  @Output() summaryEvent = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  btnSummaryClick(){
    this.summaryEvent.emit("summary clicked");
  }

}
