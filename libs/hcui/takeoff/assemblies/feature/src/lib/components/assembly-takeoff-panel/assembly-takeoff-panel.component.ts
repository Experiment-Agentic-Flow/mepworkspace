import { Component, OnDestroy, OnInit, Signal } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
  providers: [AssemblyFacade],
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency: Signal<string>;
  isAssemblyItemSearchVisible = false;
  assemblyTakeoffPanelStorageKey = 'assembly-takeoff-panel';

  constructor(
    private estimatesApi: EstimatesApi,
    private assemblyFacade: AssemblyFacade,
  ) { }

  ngOnInit() {
    this.currency = this.estimatesApi.currency;
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffCommitted();
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
