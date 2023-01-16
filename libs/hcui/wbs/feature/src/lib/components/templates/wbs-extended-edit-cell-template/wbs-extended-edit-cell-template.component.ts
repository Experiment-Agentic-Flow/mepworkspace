import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-wbs-extended-edit-cell-template',
  templateUrl: './wbs-extended-edit-cell-template.component.html',
  styleUrls: ['./wbs-extended-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WbsExtendedEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: WBSGridExtensionMethods;
  isGroupingApplied: boolean;
  isAlive = true;
  categoryActiveNodes: WbsNode[];
  selectedTags: WbsNode[] = [];
  previousCategoryActiveNodes: WbsNode[] = [];

  constructor(private translocoService: TranslocoService) {
    super();
  }

  ngOnInit(): void {}

  loadItems(cell) {
    const { wbsNodes } = this.extensionMethods.loadWbsLookUpData(cell);
    this.categoryActiveNodes = wbsNodes;
    const currentTag = this.categoryActiveNodes.find((node) => node.nodeName === cell.value);
    if (currentTag) {
      //selectedTags should contain only one element for cell update
      this.selectedTags[0] = currentTag;
    } else {
      this.selectedTags = [];
    }

    return this.categoryActiveNodes;
  }

  onItemSelected($event, cellInfo) {
    const selectedItemId = $event.value ? $event.value[0] : null;
    const selectedNode = this.categoryActiveNodes.find((n) => n.id === selectedItemId);

  const nodeMetadata = <any>{
      isUpdated: true,
      key: cellInfo.column.dataField,
    };

    if (selectedNode) {
      const categoryNameDefaultTranslation = this.translocoService.translate(`breakdownFactoring.${cellInfo.column.dataField}`, { }, 'en-US');

      nodeMetadata.nodeId = selectedNode.id;
      nodeMetadata.value = selectedNode.nodeName;
      nodeMetadata.forestId = selectedNode.forestId;
      nodeMetadata.treeId = selectedNode.treeId;
      nodeMetadata.categoryNameDefaultTranslation = categoryNameDefaultTranslation;
    }

    cellInfo.setValue(nodeMetadata);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
