import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../wbs-tag-select/wbs-tag-select.component';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';

@Component({
  selector: 'mep-wbs-tag-select-cell-template',
  standalone: true,
  templateUrl: './wbs-tag-select-cell-template.component.html',
  styleUrl: './wbs-tag-select-cell-template.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WbsTagSelectComponent, CommonModule, DxTemplateModule],
})
export class WbsTagSelectCellTemplateComponent extends BaseCellTemplateComponent {
  extensionMethods: WBSGridExtensionMethods;
  isGroupingApplied: boolean;

  private hcuiWbsApi = inject(HcuiWbsApi);
  private translocoService = inject(TranslocoService);

  wbsTree = computed(() => {
    const wbsNodeExtended = this.hcuiWbsApi.selectedTags()[0];

    return { id: wbsNodeExtended.treeId, name: wbsNodeExtended.treeName };
  });

  onWbsTagSelectionChanged(selectedNode: WbsNodeExtended, cell) {
    if (selectedNode) {
      const categoryName = this.translocoService.translate(`${cell.column.dataField}`, {}, 'en-US');

      const nodeMetadata = {
        isUpdated: true,
        key: cell.column.dataField,
        nodeId: selectedNode.id,
        value: selectedNode.nodeName,
        forestId: selectedNode.forestId,
        treeId: selectedNode.treeId,
        categoryName,
      } as any;

      cell.setValue(nodeMetadata);
    }
  }
}
