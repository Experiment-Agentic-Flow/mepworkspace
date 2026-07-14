import { Injectable, Signal } from '@angular/core';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem, SpecializedPreviewAssemblyItem, SpecializedStageItem, StageHeader } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import * as AssemblyAction from './assembly.actions';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Injectable()
export class AssemblyFacade {
  assemblyLength: Signal<number>;
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyNumberOfRuns: Signal<number>;
  assemblyLengthMultiplier: Signal<number>;
  assemblyLengthAddition: Signal<number>;
  baseAssemblyLength: Signal<number>;
  previewAssemblyItems: Signal<SpecializedPreviewAssemblyItem[]>;
  previewTotalPrice: Signal<number>;
  previewTotalLabor: Signal<number>;
  assemblyType: Signal<AssemblyType>;
  assemblyType$: Observable<AssemblyType>;
  assemblyCatalog: Signal<string>;
  assemblyKey$: Observable<string>;
  isAllAbsoluteAssembly$: Observable<boolean>;
  specializedAssemblyDescription: Signal<string>;
  specializedItems: Signal<SpecializedStageItem[]>;
  selectedStageItem: Signal<SpecializedStageItem | undefined>;
  specializedAccessoriesItems: Signal<SpecializedStageItem[]>;
  specializedWiringItems: Signal<SpecializedStageItem[]>;
  assemblyCategory: Signal<AssemblyCategory | undefined>;
  selectedStageHeader: Signal<StageHeader | undefined>;
  selectedStageHeaderKey: Signal<string | undefined>;

  /**
   * Indicates whether any pending changes for assembly takeoff exist
   */
  hasUnsavedChanges$: Observable<boolean>;

  /**
   * Indicates whether the definition of the assembly has been modified
   */
  isAssemblyDefinitionChanged$: Observable<boolean>;

  constructor(
    private store: Store<any>,
    private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyLength = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyNumberOfRuns = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyNumberOfRuns);
    this.assemblyLengthMultiplier = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyLengthMultiplier);
    this.assemblyLengthAddition = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyLengthAddition);
    this.baseAssemblyLength = this.store.selectSignal(AssemblyTakeoffQuery.getBaseAssemblyLength);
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
    this.specializedItems = this.store.selectSignal(AssemblyTakeoffQuery.getSpecializedItems);
    this.selectedStageItem = this.store.selectSignal(AssemblyTakeoffQuery.getSelectedStageItem);
    this.specializedAccessoriesItems = this.store.selectSignal(AssemblyTakeoffQuery.getSpecializedAccessoriesItems);
    this.specializedWiringItems = this.store.selectSignal(AssemblyTakeoffQuery.getSpecializedWiringItems);
    this.previewAssemblyItems = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewAssemblyItems);
    this.previewTotalPrice = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewTotalPrice);
    this.previewTotalLabor = this.store.selectSignal(AssemblyTakeoffQuery.getPreviewTotalLabor);
    this.assemblyCategory = this.store.selectSignal(AssemblyTakeoffQuery.getAssemblyCategory);
    this.selectedStageHeader = this.store.selectSignal(AssemblyTakeoffQuery.getSelectedStageHeader);
    this.selectedStageHeaderKey = this.store.selectSignal(AssemblyTakeoffQuery.getSelectedStageHeaderKey);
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

  takeoffCommitted() {
    this.store.dispatch(AssemblyAction.takeoffCommitted());
  }

  takeoffEdited(drawingId: string) {
    this.store.dispatch(AssemblyAction.takeoffEdited({ drawingId }));
  }

  specializedStageItemSelected(item: SpecializedStageItem) {
    this.store.dispatch(AssemblyAction.specializedStageItemSelected({ item }));
  }

  specializedStageItemDeselected() {
    this.store.dispatch(AssemblyAction.specializedStageItemDeselected());
  }

  assemblyCategoryChanged(category: AssemblyCategory) {
    this.store.dispatch(AssemblyAction.assemblyCategoryChanged({ category }));
  }

  stageCountChanged(count: number) {
    this.store.dispatch(AssemblyAction.stageCountChanged({ count }));
  }

  stageLengthChanged(length: number) {
    this.store.dispatch(AssemblyAction.stageLengthChanged({ length }));
  }

  numberOfRunsChanged(numberOfRuns: number) {
    this.store.dispatch(AssemblyAction.numberOfRunsChanged({ numberOfRuns }));
  }

  lengthMultiplierChanged(lengthMultiplier: number) {
    this.store.dispatch(AssemblyAction.lengthMultiplierChanged({ lengthMultiplier }));
  }

  lengthAdditionChanged(lengthAddition: number) {
    this.store.dispatch(AssemblyAction.lengthAdditionChanged({ lengthAddition }));
  }

  stageItemAddedToPreview(itemId: string, totalPrice?: number, totalLabor?: number) {
    this.store.dispatch(AssemblyAction.stageItemAddedToPreview({ itemId, totalPrice, totalLabor }));
  }

  commitDesignationTakeoff(resultsToDraw: ResultsToDraw, itemId: string, name: string) {
    this.store.dispatch(AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId, name }));
  }

  notifyDesignationCommitCompleted() {
    this.sharedGraphicalTakeoffApi.completeAutoTakeoff();
  }
}
