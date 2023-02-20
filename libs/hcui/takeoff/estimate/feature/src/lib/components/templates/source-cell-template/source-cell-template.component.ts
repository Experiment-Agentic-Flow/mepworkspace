import { Component, Input } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sourceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'source'">
        {{ t(getCatalog(cell.data)) }}
      </div>
    </div>
  `,
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private region: string;

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.applicationSettingsFacade.region$.subscribe((region) => (this.region = region));
  }

  getCatalog(lineItem: EstimateLineItem) {
    if (lineItem.isAssembly && lineItem.catalog === Catalog.Custom) {
      return Catalog.CustomAssembly;
    } else if (lineItem.catalog === Catalog.TopazComponent && this.region === 'UK') {
      return Catalog.Luckins;
    } else {
      return lineItem.catalog;
    }
  }
}
