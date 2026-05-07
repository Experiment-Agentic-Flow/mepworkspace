import { Injectable, Signal } from '@angular/core';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem, SpecializedStageItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyAction from './assembly.actions';
import { cloneDeep } from 'lodash';

@Injectable()
export class AssemblyFacade {
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyParallelRuns: Signal<number>;
  previewAssemblyItems: Signal<AssemblyItem[]>;
  previewTotalPrice: Signal<number>;
  previewTotalLabor: Signal<number>;
  assemblyType: Signal<AssemblyType>;
  assemblyType$: Observable<AssemblyType>;
  assemblyCatalog: Signal<string>;
  assemblyKey$: Observable<string>;
  isAllAbsoluteAssembly$: Observable<boolean>;
  specializedAssemblyDescription: Signal<string>;
  specializedAccessoriesItems: Signal<SpecializedStageItem[]>;
  specializedWiringItems: Signal<SpecializedStageItem[]>;

  /**
   * Indicates whether any pending changes for assembly takeoff exist
   */
  hasUnsavedChanges$: Observable<boolean>;

  /**
   * Indicates whether the definition of the assembly has been modified
   */
  isAssemblyDefinitionChanged$: Observable<boolean>;

  constructor(private store: Store<any>) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyParallelRuns = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyParallelRuns);
    this.assemblyType = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyCatalog = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyCatalog);
    this.assemblyKey$ = this.store.select(AssemblyTakeoffQuery.getAssemblyKey);
    this.isAllAbsoluteAssembly$ = this.store.select(AssemblyTakeoffQuery.getIsAllAbsoluteAssembly);
    this.hasUnsavedChanges$ = this.store.select(AssemblyTakeoffQuery.getHasUnsavedChanges);
    this.isAssemblyDefinitionChanged$ = this.store.select(AssemblyTakeoffQuery.getIsAssemblyDefinitionChanged);
    this.specializedAssemblyDescription = this.store.selectSignal(
      AssemblyTakeoffQuery.getSpecializedAssemblyDescription
    );
    this.specializedAccessoriesItems = this.store.selectSignal(AssemblyTakeoffQuery.getSpecializedAccessoriesItems);
    this.specializedWiringItems = this.store.selectSignal(AssemblyTakeoffQuery.getSpecializedWiringItems);
    this.previewAssemblyItems = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewAssemblyItems);
    this.previewTotalPrice = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewTotalPrice);
    this.previewTotalLabor = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewTotalLabor);
  }

  assemblySelectedForTakeoff(
    catalog: string,
    itemId: string,
    assemblyName: string,
    assemblyCategory: AssemblyCategory,
    listId?: string
  ) {
    this.store.dispatch(AssemblyAction.assemblySelected({ catalog, itemId, assemblyName, assemblyCategory, listId }));
  }

  countChanged(count: number) {
    this.store.dispatch(AssemblyAction.assemblyCountChanged({ count: count }));
  }

  lengthChanged(length: number) {
    this.store.dispatch(AssemblyAction.assemblyLengthChanged({ length: length }));
  }

  parallelRunsChanged(parallelRuns: number) {
    this.store.dispatch(AssemblyAction.assemblyParallelRunsChanged({ parallelRuns }));
  }

  specializedAssemblyDescriptionChanged(description: string) {
    this.store.dispatch(AssemblyAction.specializedAssemblyDescriptionChanged({ description }));
  }

  assemblyItemsAddedToPreview() {
    this.store.dispatch(AssemblyAction.assemblyItemsAddedToPreview());
  }

  takeoffCommitted() {
    this.store.dispatch(AssemblyAction.takeoffCommitted());
  }

  takeoffEdited(drawingId: string) {
    this.store.dispatch(AssemblyAction.takeoffEdited({ drawingId }));
  }
}
