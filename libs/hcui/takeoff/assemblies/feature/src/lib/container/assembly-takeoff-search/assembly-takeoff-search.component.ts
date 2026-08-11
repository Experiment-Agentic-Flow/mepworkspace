import { Component, inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();
  assemblyCategory = AssemblyCategory.Assembly;
  providerIdentifier = 'assembly';
  isTakeoffPanelVisible = false;
  pageSize = 50;

  private CoreTakeoffApi = inject(CoreTakeoffApi);
  constructor(
    private assembliesTakeoffSearchConfigFactoryService: AssembliesTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {
    this.CoreTakeoffApi.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit() {
    this.providerConfigs$ = this.assembliesTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name, AssemblyCategory.Assembly);
    this.isTakeoffPanelVisible = true;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
