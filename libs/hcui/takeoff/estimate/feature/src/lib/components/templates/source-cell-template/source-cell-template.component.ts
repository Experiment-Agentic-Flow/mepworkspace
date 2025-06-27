import { Component, Input } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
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

  constructor(private stateService: StateService) {
    super();
    this.stateService.contentViewType$.subscribe((contentViewType) => (this.contentViewType = contentViewType));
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
