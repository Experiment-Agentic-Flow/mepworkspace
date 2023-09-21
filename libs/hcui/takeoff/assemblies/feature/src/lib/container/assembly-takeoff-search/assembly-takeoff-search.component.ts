import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssemblyTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyTakeoffSearchFacade],
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyTakeoffSearchFacade: AssemblyTakeoffSearchFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyTakeoffSearchFacade.contentSelected(e.providerKey, e.item.id);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
