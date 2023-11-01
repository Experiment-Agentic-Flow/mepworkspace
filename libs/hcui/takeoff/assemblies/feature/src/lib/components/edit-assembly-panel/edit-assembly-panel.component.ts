import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { Observable, Subject } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  providers: [AssemblyFacade]
})
export class EditAssemblyPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  @Input() title: string;

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
 
  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffSaveChanges();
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