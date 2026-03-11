import { Component, Input } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '@hcworkspace/hcui/takeoff/shared/ui';
import { take } from 'rxjs';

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
    this.contentViewTypeService.viewType$.pipe(take(1)).subscribe((viewType) => {
      this.contentViewType = viewType;
      console.log('Content view type loaded:', viewType);
    });
  }
  
  getSourceText(lineItem: EstimateLineItem): string {
    if (lineItem.catalog === Catalog.Custom) {
      return lineItem.isAssembly ? Catalog.EstimateAssembly : 'EstimateItems';
    }

    if (lineItem.catalog === Catalog.TopazComponent && this.contentViewType === ContentViewType.UK) {
      return Catalog.Luckins;
    }

    if (lineItem.catalog === Catalog.ItemLibrary) {
      return 'CustomLibrary';
    }

    if (lineItem.catalog === Catalog.AssemblyLibrary && lineItem.assemblyCategory === AssemblyCategory.Designation) {
      return AssemblyCategory.Designation;
    }

    return lineItem.catalog;
  }
}
