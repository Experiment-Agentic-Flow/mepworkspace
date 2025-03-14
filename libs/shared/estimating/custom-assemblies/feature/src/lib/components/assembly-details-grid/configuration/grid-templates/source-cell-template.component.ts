import { Component, Input } from '@angular/core';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTemplateModule } from 'devextreme-angular';
import { AssemblyItemSourceType } from '@hcworkspace/shared/content/provider/model';
import { ItemSourceType } from '@hcworkspace/shared/estimating/custom-assemblies/model';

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
  standalone: true,
  imports: [
    CommonModule,
    DxTemplateModule,
    TranslocoDirective,
    TranslocoLocaleModule,
    AngularSvgIconModule,
    SharedUserInterfaceMepGridModule,
  ],
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private contentViewType: ContentViewType;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private estimatesApi: EstimatesApi,
  ) {
    super();

    if (this.featureFlagsApi.isUkLicense()) {
      this.contentViewType = ContentViewType.UK;
    } else {
      if (this.estimatesApi.selectedEstimateIndustry() === DiscriminatorIndustry.Electrical) {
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

    if (item.source === AssemblyItemSourceType.ContentListManager) {
      return 'CustomLibrary';
    }  
    else {
      return item.source;
    }
  }
}
