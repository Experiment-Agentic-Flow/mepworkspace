import { Component } from '@angular/core';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent {
  toolbarColumnGroupingDataFields: string[] = [];
  gridColumnGroupingDataFields: string[] = [];

  constructor() { }

  onGroupingIdsChanged(e) {
    //!!!
    console.log('summary-new.component > onItemGroupingsChanged');
    console.dir(e);

    this.toolbarColumnGroupingDataFields = e;
    this.gridColumnGroupingDataFields = e;
  }
}
