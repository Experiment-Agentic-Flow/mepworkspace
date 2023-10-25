import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  //providers: [AssemblyTakeoffPanelFacade],
})
export class EditAssemblyPanelComponent implements OnInit, OnDestroy {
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

  onTakeoffCommitted() {
    console.log('Not Implemented Yet');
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