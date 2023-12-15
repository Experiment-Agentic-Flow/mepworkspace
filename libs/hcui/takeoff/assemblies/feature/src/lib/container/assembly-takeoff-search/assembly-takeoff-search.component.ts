import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyFacade],
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(take(1));

    this.stateService.recommendedProductsEnabled$.pipe(take(1)).subscribe((isEnabled) => {
      this.contentSearchOptions.actions.linkSearchItem.isVisible = isEnabled;
    });
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
