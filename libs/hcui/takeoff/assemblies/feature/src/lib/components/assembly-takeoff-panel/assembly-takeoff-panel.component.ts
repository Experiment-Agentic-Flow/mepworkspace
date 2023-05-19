import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;

  constructor(
    private translocoService: TranslocoService,
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  onTakeoffCommitted() {
    this.assemblyTakeoffFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
