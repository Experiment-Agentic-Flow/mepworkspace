import { Injectable } from '@angular/core';
import {
  Assembly,
  AssemblyItemUi,
  ListCategories,
  MeasureType,
  SplitterConfig,
  TopazItem,
  ContentList,
  ReplaceAssemblyRequest,
  CreateAssemblyRequest
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { Store } from '@ngrx/store';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesPartialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

@Injectable({
  providedIn: 'root',
})
export class AssembliesFacade {
  constructor(protected store: Store<AssembliesPartialState>) {}

  lists$ = this.store.select(assembliesQuery.getAllLists);
  selectedCategories$ = this.store.select(assembliesQuery.getSelectedCategories);
  selectedList$ = this.store.select(assembliesQuery.getSelectedList);
  assemblyItems$ = this.store.select(assembliesQuery.getAssemblyItems);
  trackingAssemblyItems$ = this.store.select(assembliesQuery.getTrackingAssemblyItems);
  selectedAssembly$ = this.store.select(assembliesQuery.getSelectedAssembly);
  error$ = this.store.select(assembliesQuery.getError);
  saveListStatus$ = this.store.select(assembliesQuery.getSaveListStatus);
  isSpinnerVisible$ = this.store.select(assembliesQuery.getIsSpinnerVisible);
  expandedListsKeys$ = this.store.select(assembliesQuery.getExpandedListsKeys);
  assemblies$ = this.store.select(assembliesQuery.getAllAssemblies);
  assembliesLoaded$ = this.store.select(assembliesQuery.getAssembliesLoadedStatus);
  isEditingAssemblyItem$ = this.store.select(assembliesQuery.getIsEditingAssemblyItem);
  isSavingAssembly$ = this.store.select(assembliesQuery.getIsSavingAssembly);

  splitterConfigurationForAssemblies$ = this.store.select(assembliesQuery.getSplitterConfigurationForAssemblies);
  splitterConfigurationForAssemblyBuilder$ = this.store.select(
    assembliesQuery.getSplitterConfigurationForAssemblyBuilder
  );

  setSelectedCategories(categories: ListCategories) {
    this.store.dispatch(AssembliesActions.setSelectedCategories({ categories }));
  }

  loadLists(categories: ListCategories, parentListId: string) {
    this.store.dispatch(AssembliesActions.loadLists({ categories, parentListId }));
  }

  createList(categories: ListCategories, contentList: ContentList) {
    this.store.dispatch(AssembliesActions.tryCreateList({ categories, contentList }));
  }

  renameList(selectedList : ContentList, newListDescription: string) {
    this.store.dispatch(AssembliesActions.renameList({ selectedList, newListDescription }));
  }

  moveList(categories: ListCategories, listId: string, destinationListId: string) {
    this.store.dispatch(AssembliesActions.moveList({ categories, listId, destinationListId }));
  }

  deleteAssemblyItem(id: string) {
    this.store.dispatch(AssembliesActions.deleteAssemblyItem({ id }));
  }

  loadAssemblyItems(selectedAssemblyId: string) {
    this.store.dispatch(AssembliesActions.loadAssemblyItems({ selectedAssemblyId }));
  }

  deleteList(listId: string) {
    this.store.dispatch(AssembliesActions.deleteList({ listId }));
  }

  selectedListChanged(selectedList: ContentList) {
    this.store.dispatch(AssembliesActions.selectList({ selectedList }));
  }

  resetError() {
    this.store.dispatch(AssembliesActions.resetError());
  }

  createAssembly() {
    this.store.dispatch(AssembliesActions.createAssembly());
  }

  saveAssembly(name: string, assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.saveAssembly({ name, assemblyItems}));
  }
  
  saveNewAssembly(name: string, assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.saveNewAssembly({ name, assemblyItems}));
  }

  selectAssembly(selectedAssembly: Assembly) {
    this.store.dispatch(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  }

  searchForItems(assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.searchForItems({ assemblyItems }));
  }

  addAssemblyItem(assemblyItem: AssemblyItemUi) {
    this.store.dispatch(AssembliesActions.addAssemblyItem({ assemblyItem }));
  }

  updateAssemblyItems(assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.updateAssemblyItems({ assemblyItems }));
  }

  updateAssemblyItemIn3D(id: string, measureType: MeasureType, quantity: number) {
    this.store.dispatch(AssembliesActions.updateAssemblyItemIn3D({ id, measureType, quantity }));
  }

  updateAssemblyItem(id: string, quantity: number) {
    this.store.dispatch(AssembliesActions.updateAssemblyItem({ id, quantity }));
  }

  moveAssembly(assemblyId: string, moveRequest: ReplaceAssemblyRequest) {
    this.store.dispatch(AssembliesActions.moveAssembly({ assemblyId, moveRequest }));
  }

  loadAssemblies(listId: string) {
    this.store.dispatch(AssembliesActions.loadAssemblies({ listId }));
  }

  addExpandedListKey(categories: ListCategories, listKey: string) {
    this.store.dispatch(AssembliesActions.addExpandedListKey({ categories, listKey }));
  }

  removeExpandedListKey(listKey: string) {
    this.store.dispatch(AssembliesActions.removeExpandedListKey({ listKey: listKey }));
  }

  deleteAssembly(assemblyId: string) {
    this.store.dispatch(AssembliesActions.deleteAssembly({ assemblyId }));
  }

  duplicateAssembly(createAssemblyRequest: CreateAssemblyRequest) {
    this.store.dispatch(AssembliesActions.duplicateAssembly({ createAssemblyRequest }));
  }

  saveSplitterConfiguration(config: SplitterConfig) {
    this.store.dispatch(AssembliesActions.saveSplitterConfiguration({ config }));
  }

  setIsEditingAssemblyItem(isEditingAssemblyItem: boolean) {
    this.store.dispatch(AssembliesActions.setIsEditingAssemblyItem({ isEditingAssemblyItem }));
  }

  setIsSavingAssembly(isSavingAssembly: boolean) {
    this.store.dispatch(AssembliesActions.setIsSavingAssembly({ isSavingAssembly }));
  }
}
