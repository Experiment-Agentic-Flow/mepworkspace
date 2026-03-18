import { Component, computed, inject, model } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';

@Component({
  selector: 'mep-specialized-takeoff-panel',
  templateUrl: './specialized-takeoff-panel.component.html',
  styleUrls: ['./specialized-takeoff-panel.component.scss'],
  imports: [HcuiTakeoffCoreFeatureModule, AngularSplitModule, TranslocoModule],
  standalone: true,
})
export class SpecializedTakeoffPanelComponent {
  private navigationApi = inject(NavigationApi);
  private assemblyFacade = inject(AssemblyFacade);
  visible = model<boolean>(true);
  panelWidth = computed(() => `calc(100% - ${this.navigationApi.sidebarWidth()})`);

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffCommitted();
  }
}
