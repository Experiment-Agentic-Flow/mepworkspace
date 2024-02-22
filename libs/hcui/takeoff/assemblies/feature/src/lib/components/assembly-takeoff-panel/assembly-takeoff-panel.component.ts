import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
  providers: [AssemblyFacade],
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  isAssemblyItemSearchVisible = false;
  assemblyTakeoffPanelStorageKey = 'assembly-takeoff-panel';
  inLinkingMode = false;

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade,
    private takeoffPanelFacade: TakeoffPanelFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;

    this.takeoffPanelFacade.isTakeoffPanelOpenForLinking$.pipe().subscribe((isLinkingMode) => {
      this.inLinkingMode = isLinkingMode;
    });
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
