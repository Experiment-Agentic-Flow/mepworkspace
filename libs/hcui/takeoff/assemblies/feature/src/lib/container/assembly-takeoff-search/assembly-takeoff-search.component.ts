import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';
@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyFacade],
  standalone: false
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  unsubscribe$ = new Subject<void>();
  assemblyCategory = AssemblyCategory.Assembly;
  providerIdentifier = 'assembly';

  constructor(
    private assembliesTakeoffSearchConfigFactoryService: AssembliesTakeoffSearchConfigFactoryService,
    private assemblyFacade: AssemblyFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.assembliesTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assemblyFacade.assemblySelectedForTakeoff(e.providerKey, e.item.id, e.item.name, AssemblyCategory.Assembly);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
