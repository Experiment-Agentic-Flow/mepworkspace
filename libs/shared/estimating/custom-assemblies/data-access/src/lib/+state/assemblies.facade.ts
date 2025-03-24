import { Injectable } from '@angular/core';
import {
  Assembly,
  AssemblyItemUi,
  AssemblyItemUpdate,
  ContentList,
  CreateAssemblyRequest,
  ListCategories,
  ReplaceAssemblyRequest,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Store } from '@ngrx/store';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesPartialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class AssembliesFacade {
  constructor(protected store: Store<AssembliesPartialState>, private actions$: Actions,) {}

  selectedCategories$ = this.store.select(assembliesQuery.getSelectedCategories);
  selectedList$ = this.store.select(assembliesQuery.getSelectedList);
  assemblyItems$ = this.store.select(assembliesQuery.getAssemblyItems);
  searchForItemsFailed$ = this.store.select(assembliesQuery.getSearchForItemsFailedStatus);
  trackingAssemblyItems$ = this.store.select(assembliesQuery.getTrackingAssemblyItems);
  selectedAssembly$ = this.store.select(assembliesQuery.getSelectedAssembly);
  error$ = this.store.select(assembliesQuery.getError);
  saveListStatus$ = this.store.select(assembliesQuery.getSaveListStatus);
  isSpinnerVisible$ = this.store.select(assembliesQuery.getIsSpinnerVisible);
  assemblies$ = this.store.select(assembliesQuery.getAllAssemblies);
  assembliesLoaded$ = this.store.select(assembliesQuery.getAssembliesLoadedStatus);

  splitterConfigurationForAssemblies$ = this.store.select(assembliesQuery.getSplitterConfigurationForAssemblies);
  splitterConfigurationForAssemblyBuilder$ = this.store.select(
    assembliesQuery.getSplitterConfigurationForAssemblyBuilder
  );

  assemblyHeaderMovedSuccess$ = this.actions$.pipe(ofType(AssembliesActions.moveAssemblyHeaderSuccess));
  isOrderedContentShown = this.store.selectSignal(assembliesQuery.getIsOrderedContentShown);

  setSelectedCategories(categories: ListCategories) {
    this.store.dispatch(AssembliesActions.setSelectedCategories({ categories }));
  }

  deleteAssemblyItem(id: string, assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.deleteAssemblyItem({ id, assemblyCategory }));
  }

  loadAssemblyItems(selectedAssemblyId: string, assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.loadAssemblyItems({ selectedAssemblyId, assemblyCategory }));
  }

  selectedListChanged(selectedList: ContentList) {
    this.store.dispatch(AssembliesActions.selectList({ selectedList }));
  }

  resetError() {
    this.store.dispatch(AssembliesActions.resetError());
  }

  createAssembly(assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.createAssembly({assemblyCategory}));
  }

  saveAssembly(name: string, assemblyItems: AssemblyItemUi[], assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.saveAssembly({ name, assemblyItems, assemblyCategory }));
  }

  saveNewAssembly(name: string, assemblyCategory: string, assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.saveNewAssembly({ name, assemblyCategory, assemblyItems }));
  }

  selectAssembly(selectedAssembly: Assembly) {
    this.store.dispatch(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  }

  searchForItems(assemblyItems: AssemblyItemUi[]) {
    this.store.dispatch(AssembliesActions.searchForItems({ assemblyItems }));
  }

  addSearchItem(item: any, assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.addSearchItem({ item, assemblyCategory }));
  }

  addSearchedAssemblyItems(item: any) {
    this.store.dispatch(AssembliesActions.addSearchedAssemblyItems({ item }));
  }

  updateAssemblyItem(assemblyItemUpdate: AssemblyItemUpdate) {
    this.store.dispatch(AssembliesActions.updateAssemblyItem({ assemblyItemUpdate }));
  }

  moveAssembly(assemblyId: string, moveRequest: ReplaceAssemblyRequest) {
    this.store.dispatch(AssembliesActions.moveAssembly({ assemblyId, moveRequest }));
  }

  loadAssemblies(listId: string) {
    this.store.dispatch(AssembliesActions.loadAssemblies({ listId }));
  }

  deleteAssembly(assemblyId: string, assemblyCategory: string) {
    this.store.dispatch(AssembliesActions.deleteAssembly({ assemblyId, assemblyCategory }));
  }

  duplicateAssembly(createAssemblyRequest: CreateAssemblyRequest) {
    this.store.dispatch(AssembliesActions.duplicateAssembly({ createAssemblyRequest }));
  }

  saveSplitterConfiguration(config: SplitterConfig) {
    this.store.dispatch(AssembliesActions.saveSplitterConfiguration({ config }));
  }

  moveAssemblyHeader(assemblyHeaderId: string, lowerBoundId?: string, upperBoundId?: string) {
    this.store.dispatch(AssembliesActions.moveAssemblyHeader({ assemblyHeaderId, lowerBoundId, upperBoundId }));
  }

  showOrderedContent() {
    this.store.dispatch(AssembliesActions.showOrderedContent());
  }
}
