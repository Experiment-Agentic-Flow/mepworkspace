import { Component, inject, input, model, Signal, ChangeDetectionStrategy } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { map, take } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { toSignal } from '@angular/core/rxjs-interop';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SpecializedTakeoffPanelComponent } from '../../components/specialized-takeoff-panel/specialized-takeoff-panel.component';

@Component({
  selector: 'mep-specialized-takeoff',
  imports: [HcuiTakeoffCoreFeatureModule, SpecializedTakeoffPanelComponent],
  templateUrl: './specialized-takeoff-search.component.html',
  styleUrls: ['./specialized-takeoff-search.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[class.overlay-parent]': 'panelCoversParent() && isTakeoffPanelVisible()',
  },
})
export class SpecializedTakeoffSearchComponent {
  searchProviderConfigs: Signal<ContentSearchProviderConfig[]>;
  private workbenchAssembliesApi = inject(WorkbenchAssembliesApi);
  private assemblyFacade = inject(AssemblyFacade);
  panelCoversParent = input(false);
  isTakeoffPanelVisible = model(false);

  constructor() {
    this.searchProviderConfigs = toSignal(
      this.workbenchAssembliesApi.getSpecializedAssembliesSearchConfig().pipe(
        map((config) => [config]),
        take(1)
      )
    );
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(
      e.providerKey,
      e.item.id,
      e.item.name,
      AssemblyCategory.SpecializedBase,
      e.filterKey
    );
    this.isTakeoffPanelVisible.set(true);
  }
}
