import { FormControl, FormGroup } from '@angular/forms';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { takeWhile } from 'rxjs/operators';

@Component({
  templateUrl: './work-breakdown-edit-cell-template.component.html',
  styleUrls: ['./work-breakdown-edit-cell-template.component.scss'],
})
export class WorkBreakdownEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  wbsNodes: WbsNode[];
  deletedWbsNodes: WbsNode[];
  isAlive = true;
  workBreakDownForm: FormGroup;

  constructor(private wbsFacade: WbsFacade) {
    super();
  }

  ngOnInit(): void {
    this.wbsFacade.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });
    this.wbsFacade.deletedWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((deletedWbsNodes) => {
      this.deletedWbsNodes = deletedWbsNodes;
    });
    this.workBreakDownForm = new FormGroup({
      workBreakdown: new FormControl(''),
    });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  onItemChanged(nodeEvent: WbsNode, cellInfo) {
    const nodeMetadata = <any>{
      isUpdated: true
    };

    if (nodeEvent) {
      nodeMetadata.nodeId = nodeEvent.id,
      nodeMetadata.value = nodeEvent.nodeName,
      nodeMetadata.forestId = nodeEvent.forestId,
      nodeMetadata.treeId = nodeEvent.treeId
    }

    cellInfo.setValue(nodeMetadata);
  }

  setSelectedItem(nodeName: string) {
    let selectedNode = this.wbsNodes.find((item) => item.nodeName === nodeName);
    if(selectedNode === undefined) {
      selectedNode = this.deletedWbsNodes.find((item) => item.nodeName === nodeName);
    }
    this.workBreakDownForm.value.workBreakdown = selectedNode;
    return selectedNode;
  }
}
