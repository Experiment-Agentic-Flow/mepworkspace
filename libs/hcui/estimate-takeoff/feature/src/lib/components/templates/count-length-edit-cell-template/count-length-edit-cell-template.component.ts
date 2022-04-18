import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.css']
})

export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {
  }
  
  onKeyDown($event,cellInfo){
    debugger
    const lineItem: EstimateLineItem = cellInfo.data;
    const length = <any>{
      value: 100,
      key: cellInfo.column.name
    };
   
    cellInfo.setValue(length);
    debugger
  }
}
