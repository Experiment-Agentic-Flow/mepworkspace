import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import cloneDeep from 'lodash/cloneDeep';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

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
    this.assemblyTakeoffFacade.assemblyType$.pipe(takeUntil(this.unsubscribe$)).subscribe((assemblyType) => {
      this.assemblyType = assemblyType;
    });

    this.assemblyTakeoffFacade.assemblyCount$.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.count = count;
    });

    this.assemblyTakeoffFacade.assemblyLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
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

    //update assemblyType
    let assemblyType: AssemblyType = this.assemblyType;
    //when measureType of newAssemblyItem is different from the parent assembly assemblyType, the assemblyType has to be changed to LengthAndCount
    if (((newAssemblyItem.measureType === ItemMeasureType.Count || newAssemblyItem.measureType as string === "Count") && this.assemblyType !== AssemblyType.Count) ||
        ((newAssemblyItem.measureType === ItemMeasureType.Length || newAssemblyItem.measureType as string === "Length") && this.assemblyType !== AssemblyType.Length)) {
      //when measureType is different and parent assemblyType is not LengthAndCount, set assemblyType to LengthAndCount and do the required changes after assemblyType changes
      if (this.assemblyType !== AssemblyType.LengthAndCount) {
        assemblyType = AssemblyType.LengthAndCount;
        this.assemblyTakeoffFacade.typeChanged(assemblyType);
      }
    }
    
    this.assemblyTakeoffFacade.addAssemblyComponentItem(newAssemblyItem, assemblyType);
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
    this.unsubscribe$.next();
  }
}
