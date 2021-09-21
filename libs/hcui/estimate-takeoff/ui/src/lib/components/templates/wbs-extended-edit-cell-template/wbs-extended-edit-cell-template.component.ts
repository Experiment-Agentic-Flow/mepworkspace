import { Component, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-wbs-extended-edit-cell-template',
  templateUrl: './wbs-extended-edit-cell-template.component.html',
  styleUrls: ['./wbs-extended-edit-cell-template.component.scss'],
})
export class WbsExtendedEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
  isAlive = true;
  activeNodes: WbsNode[];
  deletedWbsNodes: WbsNode[]; //needed?

  constructor() {
    super();
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  ngOnInit(): void {}

  loadItems(cell: { column: any; data?: any; component?: dxDataGrid }) {
    const { wbsNodes, deletedWbsNodes } = super.loadCellLookupData(cell);
    this.activeNodes = wbsNodes;
    this.deletedWbsNodes = deletedWbsNodes;

    return this.activeNodes;
  }
}
