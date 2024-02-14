import { Injectable } from '@angular/core';
import {
  Assembly,
  AssemblyItem,
  ListCategories,
  MeasureType,
  SplitterConfig,
  TopazItem,
  UiContentList,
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
  selectedIndustry$ = this.store.select(assembliesQuery.getSelectedIndustry);
  selectedList$ = this.store.select(assembliesQuery.getSelectedList);
  isRootListsLoaded$ = this.store.select(assembliesQuery.getRootListsLoaded);
  assemblyItems$ = this.store.select(assembliesQuery.getAssemblyItems);
  selectedAssembly$ = this.store.select(assembliesQuery.getSelectedAssembly);
  error$ = this.store.select(assembliesQuery.getError);
  saveListStatus$ = this.store.select(assembliesQuery.getSaveListStatus);
  topazItems$ = this.store.select(assembliesQuery.getTopazItems);
  isSpinnerVisible$ = this.store.select(assembliesQuery.getIsSpinnerVisible);
  isCreatorInitialized$ = this.store.select(assembliesQuery.getIsCreatorInitialized);
  expandedListsKeys$ = this.store.select(assembliesQuery.getExpandedListsKeys);
  assemblies$ = this.store.select(assembliesQuery.getAllAssemblies);
  assembliesLoaded$ = this.store.select(assembliesQuery.getAssembliesLoadedStatus);
  isEditingAssemblyItem$ = this.store.select(assembliesQuery.getIsEditingAssemblyItem);
  isSavingAssembly$ = this.store.select(assembliesQuery.getIsSavingAssembly);

  splitterConfigurationForAssemblies$ = this.store.select(assembliesQuery.getSplitterConfigurationForAssemblies);
  splitterConfigurationForAssemblyBuilder$ = this.store.select(
    assembliesQuery.getSplitterConfigurationForAssemblyBuilder
  );

  setSelectedCategories(categories: ListCategories, industry: string) {
    this.store.dispatch(AssembliesActions.setSelectedCategories({ categories, industry }));
  }

  loadLists(categories: ListCategories, parentListId: string) {
    this.store.dispatch(AssembliesActions.loadLists({ categories, parentListId }));
  }

  loadListsEmpty() {
    this.store.dispatch(AssembliesActions.getRootListsEmpty());
  }

  createList(categories: ListCategories, contentList: UiContentList) {
    this.store.dispatch(AssembliesActions.createList({ categories, contentList }));
  }

  renameList(selectedList : UiContentList, newListDescription: string) {
    this.store.dispatch(AssembliesActions.renameList({ selectedList, newListDescription }));
  }

  moveList(categories: ListCategories, listId: string, destinationListId: string) {
    this.store.dispatch(AssembliesActions.moveList({ categories, listId, destinationListId }));
  }

  addAssemblyItemIn3D(item: TopazItem) {
    this.store.dispatch(AssembliesActions.addAssemblyItemIn3D({ item: item }));
  }

  deleteAssemblyItem(id: string) {
    this.store.dispatch(AssembliesActions.deleteAssemblyItem({ id }));
  }

  deleteAssemblyItemSuccess(id: string) {
    this.store.dispatch(AssembliesActions.deleteAssemblyItemSuccess({ id }));
  }

  loadAssemblyItems(selectedAssemblyId: string) {
    this.store.dispatch(AssembliesActions.loadAssemblyItems({ selectedAssemblyId }));
  }

  deleteList(listId: string) {
    this.store.dispatch(AssembliesActions.deleteList({ listId }));
  }

  selectedListChanged(selectedList: UiContentList) {
    this.store.dispatch(AssembliesActions.selectList({ selectedList }));
  }

  resetError() {
    this.store.dispatch(AssembliesActions.resetError());
  }

  createAssembly() {
    this.store.dispatch(AssembliesActions.createAssembly());
  }

  saveAssembly(name: string) {
    this.store.dispatch(AssembliesActions.saveAssembly({ name }));
  }

  selectAssembly(selectedAssembly: Assembly) {
    this.store.dispatch(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  }

  addTopazItem(topazItems: TopazItem[]) {
    this.store.dispatch(AssembliesActions.addTopazItem({ topazItems }));
  }

  addAssemblyItem(assemblyItem: AssemblyItem) {
    this.store.dispatch(AssembliesActions.addAssemblyItem({ assemblyItem }));
  }

  updateAssemblyItems(assemblyItems: AssemblyItem[]) {
    this.store.dispatch(AssembliesActions.updateAssemblyItems({ assemblyItems }));
  }

  updateAssemblyItemIn3D(id: string, measureType: MeasureType, quantity: number) {
    this.store.dispatch(AssembliesActions.updateAssemblyItemIn3D({ id, measureType, quantity }));
  }

  updateAssemblyItem(id: string, quantity: number) {
    this.store.dispatch(AssembliesActions.updateAssemblyItem({ id, quantity }));
  }

  searchForTopazItems(topazIds: string[]) {
    this.store.dispatch(AssembliesActions.searchForTopazItems({ topazIds }));
  }

  moveAssembly(assemblyId: string, destinationListId: string) {
    this.store.dispatch(AssembliesActions.moveAssembly({ assemblyId, destinationListId }));
  }

  clearInMemoryDatabase() {
    this.store.dispatch(AssembliesActions.clearInMemoryDatabase());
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

  duplicateAssembly(assemblyId: string) {
    this.store.dispatch(AssembliesActions.duplicateAssembly({ assemblyId }));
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
