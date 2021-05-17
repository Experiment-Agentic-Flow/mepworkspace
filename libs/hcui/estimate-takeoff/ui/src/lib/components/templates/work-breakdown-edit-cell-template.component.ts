import { FormControl, FormGroup } from '@angular/forms';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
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
  featureWbs: boolean;
  isAlive = true;
  itemForm: FormGroup;

  constructor(private wbsFacade: WbsFacade) {
    super();
  }

  ngOnInit(): void {
    this.wbsFacade.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });
    this.itemForm = new FormGroup({
      workBreakdown: new FormControl(''),
    });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  onItemChanged(nodeEvent: WbsNode, cellInfo){
    let nodeMetadata = <any>{
      isWorkBreakdownUpdate: true
    };

    if(nodeEvent){
      nodeMetadata.nodeId = nodeEvent.id,
      nodeMetadata.nodeName = nodeEvent.nodeName,
      nodeMetadata.forestId = nodeEvent.forestId,
      nodeMetadata.treeId = nodeEvent.treeId
    }

    cellInfo.setValue(nodeMetadata);
  }

  setSelectedItem(nodeName: string) {
    const selectedNode = this.wbsNodes.find((item) => item.nodeName === nodeName);
    return selectedNode;
  }
}
