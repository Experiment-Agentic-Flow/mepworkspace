import { Component, inject, OnInit } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, take } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { SpecializedTakeoffSearchConfigFactoryService } from '../../services/specialized-takeoff-search-config-factory.service';

@Component({
  selector: 'mep-specialized-takeoff',
  standalone: false,
  templateUrl: './specialized-takeoff-search.component.html',
  styleUrls: ['./specialized-takeoff-search.component.scss'],
})
export class SpecializedTakeoffSearchComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;

  assemblyCategory = AssemblyCategory.Designation;
  isTakeoffPanelVisible = false;
  private coreTakeoffFacade = inject(CoreTakeoffFacade);

  constructor(
    private specializedTakeoffSearchConfigFactoryService: SpecializedTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit() {
    this.providerConfigs$ = this.specializedTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name, AssemblyCategory.Specialized);
    this.isTakeoffPanelVisible = true;
  }
}
