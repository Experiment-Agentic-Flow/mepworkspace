import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';
import { upperFirst } from 'lodash';
import { CommonModule } from '@angular/common';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsTagSelectComponent } from '../../wbs-tag-select/wbs-tag-select.component';
import { GridColumnWidthDirective } from '../../../directives/grid-column-width.directive';

@Component({
  selector: 'mep-wbs-edit-cell',
  templateUrl: './wbs-edit-cell-template.component.html',
  styleUrl: './wbs-edit-cell-template.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WbsTagSelectComponent, CommonModule, DxTemplateModule, GridColumnWidthDirective],
})
export class WbsEditCellTemplateComponent {
  static templateName = 'wbsEditCellTemplate';
  templateName = WbsEditCellTemplateComponent.templateName;

  private translocoService = inject(TranslocoService);
  private wbsCategoryLookup = new Map<string, { id: string; name: string }>();
  private estimatesApi = inject(HcuiEstimatesApi);

  // Use signal for reactive column width tracking that works with OnPush change detection
  columnWidths = signal<Record<string, number>>({});

  constructor() {}

  getCategoryInfo(cell) {
    var wbsCategoryField = cell.column.dataField;

    // function gets called multiple times during rendering, look for entry in cache first
    if (this.wbsCategoryLookup.has(wbsCategoryField)) {
      return this.wbsCategoryLookup.get(wbsCategoryField);
    }

    var wbsCategoryName = this.getWbsCategoryNameFromDatafield(wbsCategoryField);
    var wbsCategoryForCell = this.estimatesApi.getEstimateWbsTreeByName(wbsCategoryName);

    var wbsCategoryInfo = {
      id: wbsCategoryForCell.id,
      name: wbsCategoryForCell.name,
    };
    this.wbsCategoryLookup.set(wbsCategoryField, wbsCategoryInfo);
    return wbsCategoryInfo;
  }

  onColumnWidthDetected(width: number, cell) {
    const columnKey = cell.column.dataField;
    console.log('Column width detected in template:');
    //check if width for the current column is different from what record contains
    if (this.columnWidths()[columnKey] !== width) {
      console.log('WIDTH and COLUMN', width, 'for column:', columnKey);
      // Update signal with new width - this triggers change detection properly
      this.columnWidths.update((widths) => ({
        ...widths,
        [columnKey]: width,
      }));
    }
  }

  onWbsTagSelectionChanged(selectedTag: WbsNodeExtended, cell) {
    var translatedCategoryName = this.translocoService.translate(`${cell.column.dataField}`);

    const nodeWithMetadata = {
      key: cell.column.dataField,
      categoryName: translatedCategoryName,
      nodeId: selectedTag.id,
      value: selectedTag.nodeName,
      forestId: selectedTag.forestId,
      treeId: selectedTag.treeId,
    } as any;

    cell.setValue(nodeWithMetadata);
    cell.component.closeEditCell();
  }

  private getWbsCategoryNameFromDatafield(dataField: string): string {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      return upperFirst(dataField);
    }
  }
}
