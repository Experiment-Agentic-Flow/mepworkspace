import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;

  isAssemblyItemSearchVisible = false;

  //count, length or both
  assemblyType: AssemblyType;
  //the measurements:
  count: number;
  length: number;

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
    this.assemblyTakeoffFacade.assemblyType$.pipe(takeUntil(this.isDestroyed$)).subscribe((assemblyType) => {
      this.assemblyType = assemblyType;
    });

    this.assemblyTakeoffFacade.assemblyCount$.pipe(takeUntil(this.isDestroyed$)).subscribe((count) => {
      this.count = count;
    });

    this.assemblyTakeoffFacade.assemblyLength$.pipe(takeUntil(this.isDestroyed$)).subscribe((length) => {
      this.length = length;
    });
  }

  onTakeoffCommitted() {
    this.assemblyTakeoffFacade.takeoffCommitted();
  }

  onAddAssemblyItemClicked() {
    if (!this.count && !this.length)
      this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemAdded(assemblyItem: EstimateLineItem) {
    this.isAssemblyItemSearchVisible = false;
    const newAssemblyItem = cloneDeep(assemblyItem);
    this.assemblyTakeoffFacade.addAssemblyComponentItem(newAssemblyItem);
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
