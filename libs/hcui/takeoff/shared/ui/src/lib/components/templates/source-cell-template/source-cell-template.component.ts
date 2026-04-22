import { ChangeDetectionStrategy, Component, computed, inject, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeFactory } from '../../../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

type SourceLineItem = Pick<EstimateLineItem, 'catalog' | 'isAssembly' | 'assemblyCategory'>;
type SourceKeyResolver = (item: SourceLineItem) => string;

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sourceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'source'">
        {{ t(resolveKey(cell.data)) }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [DxTemplateModule, TranslocoModule],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods!: MEPExtensionMethods;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  private static readonly resolveCustom: SourceKeyResolver = (item) =>
    item.isAssembly ? Catalog.EstimateAssembly : 'EstimateItems';

  private static readonly resolveAssemblyLibrary: SourceKeyResolver = (item) =>
    item.assemblyCategory === AssemblyCategory.Designation ? AssemblyCategory.Designation : Catalog.AssemblyLibrary;

  private readonly catalogKeyMap = computed<Map<string, SourceKeyResolver>>(
    () =>
      new Map([
        [Catalog.Custom, SourceCellTemplateComponent.resolveCustom],
        [Catalog.TopazComponent, () => (this.featureFlagsApi.isUkLicense() ? Catalog.Luckins : Catalog.TopazComponent)],
        [Catalog.ItemLibrary, () => 'CustomLibrary'],
        [Catalog.AssemblyLibrary, SourceCellTemplateComponent.resolveAssemblyLibrary],
      ])
  );

  resolveKey(lineItem: SourceLineItem): string {
    const entry = this.catalogKeyMap().get(lineItem?.catalog);
    return entry ? entry(lineItem) : lineItem?.catalog;
  }
}
