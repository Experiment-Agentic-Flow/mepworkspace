import { Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take} from 'rxjs/operators';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyFacade],
  standalone: false,
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();
  assemblyCategory = AssemblyCategory.Assembly;
  providerIdentifier = 'assembly';
  isTakeoffPanelVisible = false;
  enablePaginationMargin = false;
  pageSize = 50;

  private coreTakeoffFacade = inject(CoreTakeoffFacade);
  private graphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  constructor(
    private assembliesTakeoffSearchConfigFactoryService: AssembliesTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });

    effect(() => {
      this.enablePaginationMargin = !this.graphicalTakeoffApi.isInitializedCanvasManager();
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
