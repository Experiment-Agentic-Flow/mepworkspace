import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { Observable, take } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
@Component({
  selector: 'mep-designation-takeoff',
  standalone: false,
  templateUrl: './designation-takeoff-search.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./designation-takeoff-search.component.scss'],
})
export class DesignationTakeoffSearchComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;

  assemblyCategory = AssemblyCategory.Designation;
  isTakeoffPanelVisible = false;
  private CoreTakeoffApi = inject(CoreTakeoffApi);
  constructor(
    private designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {
    this.CoreTakeoffApi.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit() {
    this.providerConfigs$ = this.designationTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name, AssemblyCategory.Designation);
    this.isTakeoffPanelVisible = true;
  }
}
