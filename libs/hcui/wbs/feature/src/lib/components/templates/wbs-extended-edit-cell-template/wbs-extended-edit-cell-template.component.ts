import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-wbs-extended-edit-cell-template',
  templateUrl: './wbs-extended-edit-cell-template.component.html',
  styleUrls: ['./wbs-extended-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class WbsExtendedEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: WBSGridExtensionMethods;
  isGroupingApplied: boolean;
  isAlive = true;
  categoryActiveNodes: WbsNode[];
  selectedKeys: string[] = [];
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
      this.selectedKeys[0] = currentTag.id;
    } else {
      this.selectedKeys = [];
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
      const categoryName = this.translocoService.translate(`${cellInfo.column.dataField}`, { }, 'en-US');

      nodeMetadata.nodeId = selectedNode.id;
      nodeMetadata.value = selectedNode.nodeName;
      nodeMetadata.forestId = selectedNode.forestId;
      nodeMetadata.treeId = selectedNode.treeId;
      nodeMetadata.categoryName = categoryName;
    }

    cellInfo.setValue(nodeMetadata);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
