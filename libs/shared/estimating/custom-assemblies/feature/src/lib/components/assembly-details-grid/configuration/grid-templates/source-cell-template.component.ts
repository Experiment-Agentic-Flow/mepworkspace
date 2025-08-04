import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ItemSourceType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  BaseCellTemplateComponent,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTemplateModule } from 'devextreme-angular';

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
    imports: [
        CommonModule,
        DxTemplateModule,
        TranslocoDirective,
        TranslocoLocaleModule,
        AngularSvgIconModule,
        SharedUserInterfaceMepGridModule,
    ]
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private contentViewType: ContentViewType;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private estimatesApi: EstimatesApi
  ) {
    super();

    if (this.featureFlagsApi.isUkLicense()) {
      this.contentViewType = ContentViewType.UK;
    } else {
      if (this.estimatesApi.selectedEstimateIndustry() === Industry.Electrical) {
        this.contentViewType = ContentViewType.NAElectrical;
      } else {
        this.contentViewType = ContentViewType.NAMechanical;
      }
    }
  }

  getSourceText(item) {
    if (item.source === ItemSourceType.Topaz && this.contentViewType === ContentViewType.UK) {
      return Catalog.Luckins;
    }

    if (item.source === ItemSourceType.Topaz && this.contentViewType !== ContentViewType.UK) {
      return Catalog.TopazComponent;
    }

    if (item.source === ItemSourceType.ContentListManager) {
      return 'CustomLibrary';
    } else {
      return item.source;
    }
  }
}
