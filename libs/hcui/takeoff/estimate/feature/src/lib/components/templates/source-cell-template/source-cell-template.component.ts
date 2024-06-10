import { Component, Input } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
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
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private contentViewType: ContentViewType;
  isEditAssemblyAfterTOEnabled: boolean = false;

  constructor(private stateService: StateService) {
    super();
    this.stateService.contentViewType$.subscribe((contentViewType) => (this.contentViewType = contentViewType));

    this.stateService.featureDevEditAssemblyAfterTO$.pipe(take(1)).subscribe((enabled) => {
      this.isEditAssemblyAfterTOEnabled = enabled;
    });
  }

  getSourceText(lineItem: EstimateLineItem) {
    if (lineItem.isAssembly && lineItem.catalog === Catalog.Custom) {
      return this.isEditAssemblyAfterTOEnabled ? Catalog.EstimateAssembly : Catalog.CustomAssembly;
    } else if (!lineItem.isAssembly && lineItem.catalog === Catalog.Custom) {
      return this.isEditAssemblyAfterTOEnabled ? "EstimateItems" : Catalog.Custom;
    } else if (lineItem.catalog === Catalog.TopazComponent && this.contentViewType === ContentViewType.UK) {
      return Catalog.Luckins;
    }
    else if (lineItem.catalog === Catalog.ItemLibrary) {
      return 'CustomLibrary';
    }
    else {
      return lineItem.catalog;
    }
  }
}
