import { Component, inject, OnInit, Signal } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { map, Observable, take } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';

@Component({
  selector: 'mep-specialized-takeoff',
  imports: [HcuiTakeoffCoreFeatureModule],
  templateUrl: './specialized-takeoff-search.component.html',
  styleUrls: ['./specialized-takeoff-search.component.scss'],
  standalone: true,
})
export class SpecializedTakeoffSearchComponent implements OnInit {
  searchProviderConfigs: Signal<ContentSearchProviderConfig[]>;
  private workbenchAssembliesApi = inject(WorkbenchAssembliesApi);
  private assemblyFacade = inject(AssemblyFacade);

  constructor() { 
    this.searchProviderConfigs = toSignal(this.workbenchAssembliesApi.getSpecializedAssembliesSearchConfig().pipe(
      map((config) => [config]),
      take(1))
    );
  }

  ngOnInit() {
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name, AssemblyCategory.Specialized);
  }
}
