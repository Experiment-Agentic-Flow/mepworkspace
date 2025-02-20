import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
  providers: [AssemblyFacade],
  standalone: false
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  isAssemblyItemSearchVisible = false;
  assemblyTakeoffPanelStorageKey = 'assembly-takeoff-panel';

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade,
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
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
