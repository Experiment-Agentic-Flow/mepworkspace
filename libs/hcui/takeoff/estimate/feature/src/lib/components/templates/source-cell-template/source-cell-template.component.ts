import { Component, Input } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../../../services/content-view-type.service';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sourceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'source'">
        {{ t(getSourceText(cell.data)) }}
      </div>
    </div>
  `,
  standalone: false,
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private contentViewType: ContentViewType;

  constructor(
    private contentViewTypeService: ContentViewTypeService
  ) {
    super();
    this.contentViewTypeService.viewType$.subscribe((viewType) => (this.contentViewType = viewType));
  }
  
  getSourceText(lineItem: EstimateLineItem) {
    if (lineItem.isAssembly && lineItem.catalog === Catalog.Custom) {
      return Catalog.EstimateAssembly;
    } else if (!lineItem.isAssembly && lineItem.catalog === Catalog.Custom) {
      return 'EstimateItems';
    } else if (lineItem.catalog === Catalog.TopazComponent && this.contentViewType === ContentViewType.UK) {
      return Catalog.Luckins;
    } else if (lineItem.catalog === Catalog.ItemLibrary) {
      return 'CustomLibrary';
    } else if (lineItem.catalog === Catalog.AssemblyLibrary) {
      if (lineItem.assemblyCategory === AssemblyCategory.Designation) {
        return AssemblyCategory.Designation;
      }

      return lineItem.catalog;
    } else {
      return lineItem.catalog;
    }
  }
}
