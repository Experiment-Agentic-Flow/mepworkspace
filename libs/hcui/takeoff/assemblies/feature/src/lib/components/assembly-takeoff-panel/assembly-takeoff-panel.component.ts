import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';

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
    private stateService: TakeoffAssembliesFeatureStateServiceInterface
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
