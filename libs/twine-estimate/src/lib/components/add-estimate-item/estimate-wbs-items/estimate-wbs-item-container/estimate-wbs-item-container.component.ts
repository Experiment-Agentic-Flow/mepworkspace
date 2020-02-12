import { Component, OnInit, Input } from '@angular/core';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';

@Component({
  selector: 'hcworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss']
})
export class EstimateWbsItemContainerComponent implements OnInit {

  wbs: EditingWbsRow;

  @Input('wbs') set setWbs(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
    }
  }

  @Input() wbsHierarchies: any;

  constructor() { }

  ngOnInit() {
  }

}
