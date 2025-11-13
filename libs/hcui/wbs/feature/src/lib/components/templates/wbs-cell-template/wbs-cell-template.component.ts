import { ChangeDetectionStrategy, Component, computed, inject, input, Input, signal, Signal } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { CommonModule } from '@angular/common';
import { upperFirst } from 'lodash';
import { DxTemplateModule } from 'devextreme-angular';
import { WbsCellTemplateExtensions } from './wbs-cell-template.extensions';
interface WbsCellInfo {
  color: string | undefined;
  isTagValueHidden: boolean;
  isReadOnly: boolean;
}

@Component({
  selector: 'mep-wbs-cell',
  templateUrl: './wbs-cell-template.component.html',
  styleUrls: ['./wbs-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SharedUserInterfaceMepChipsModule, CommonModule, DxTemplateModule],
})
export class WbsCellTemplateComponent extends BaseCellTemplateComponent {
  static templateName = 'wbsCellTemplate';
  templateName = WbsCellTemplateComponent.templateName;

  @Input() extensionMethods: WbsCellTemplateExtensions;
  @Input() isGroupingApplied: boolean;

  private estimatesApi = inject(HcuiEstimatesApi);
  private cellInfoLookup = new Map<string, Signal<WbsCellInfo>>();

  constructor() {
    super();
  }

  getCellInfo = (cell: any): Signal<WbsCellInfo> => {
    // Create a unique cache key based on cell identity
    const cacheKey = `${cell.data.id}_${cell.column.dataField}`;

    // Return cached cell info if it exists
    if (this.cellInfoLookup.has(cacheKey)) {
      return this.cellInfoLookup.get(cacheKey)!;
    }

    var wbsCategoryField = cell.column.dataField;
    var wbsCategoryName = this.getWbsCategoryNameFromDatafield(wbsCategoryField);

    // Get the category Id from line metadata
    const computedWbsCellInfo = computed(() => {
      // Need category details to be able to get the color
      var wbsCategoryForCell = this.estimatesApi.getEstimateWbsTreeByName(wbsCategoryName);

      if (!wbsCategoryForCell) {
        return;
      }

      var isTagValueHidden = this.extensionMethods.isWbsCellHidden
        ? this.extensionMethods.isWbsCellHidden(cell)
        : false;

      const result: WbsCellInfo = {
        color: wbsCategoryForCell.color,
        isTagValueHidden,
        isReadOnly: this.extensionMethods.isWbsCellReadOnly ? this.extensionMethods.isWbsCellReadOnly(cell) : false,
      };
      return result;
    });
    this.cellInfoLookup.set(cacheKey, computedWbsCellInfo);

    return computedWbsCellInfo;
  };

  private getWbsCategoryNameFromDatafield(dataField: string): string {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      return upperFirst(dataField);
    }
  }
}
