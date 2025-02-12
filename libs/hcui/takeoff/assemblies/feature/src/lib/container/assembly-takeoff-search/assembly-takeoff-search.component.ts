import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyFacade],
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();

  constructor(
    private assembliesTakeoffSearchConfigFactoryService: AssembliesTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.assembliesTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
