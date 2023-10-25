import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
})
export class EditAssemblyPanelComponent  {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  @Input() title: string;

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
 
  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  // onTakeoffCommitted() {
  //   //TODO: Implement
  // }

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