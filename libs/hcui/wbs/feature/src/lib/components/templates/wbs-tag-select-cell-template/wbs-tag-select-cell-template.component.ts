import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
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

  wbsTree = computed(() => {
    const wbsNodeExtended = this.hcuiWbsApi.selectedTags()[0];

    return { id: wbsNodeExtended.treeId, name: wbsNodeExtended.treeName };
  });
}
