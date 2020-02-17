import { Component, OnInit, Input } from '@angular/core';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { EstimateWbsItem } from '../../add-estimate-item';

@Component({
  selector: 'hcworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss']
})
export class EstimateWbsItemContainerComponent implements OnInit {

  @Input() leafWbsHierarchyId: string;
  @Input('wbses') wbses: EstimateWbsItem;
  constructor() { }

  ngOnInit() {
  }
}
