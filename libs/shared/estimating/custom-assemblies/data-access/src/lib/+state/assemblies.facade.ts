import { Injectable } from '@angular/core';
import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Store } from '@ngrx/store';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesPartialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

@Injectable({
  providedIn: 'root',
})
export class AssembliesFacade {
  constructor(protected store: Store<AssembliesPartialState>) {}

  folders$ = this.store.select(assembliesQuery.getAllFolders);
  rootFolders$ = this.store.select(assembliesQuery.getRootFolders);
  selectedRootFolderId$ = this.store.select(assembliesQuery.getSelectedRootFolderId);
  isRootFoldersLoaded$ = this.store.select(assembliesQuery.getRootFoldersLoaded);
  assemblyItems$ = this.store.select(assembliesQuery.getAssemblyItems);
  selectedFolder$ = this.store.select(assembliesQuery.getSelectedFolder);
  selectedAssembly$ = this.store.select(assembliesQuery.getSelectedAssembly);
  error$ = this.store.select(assembliesQuery.getError);
  saveFolderStatus$ = this.store.select(assembliesQuery.getSaveFolderStatus);
  topazItems$ = this.store.select(assembliesQuery.getTopazItems);
  isSpinnerVisible$ = this.store.select(assembliesQuery.getIsSpinnerVisible);
  isCreatorInitialized$ = this.store.select(assembliesQuery.getIsCreatorInitialized);
  expandedFoldersKeys$ = this.store.select(assembliesQuery.getExpandedFoldersKeys);
  assemblies$ = this.store.select(assembliesQuery.getAllAssemblies);
  assembliesLoaded$ = this.store.select(assembliesQuery.getAssembliesLoadedStatus);
  isEditingAssemblyItem$ = this.store.select(assembliesQuery.getIsEditingAssemblyItem);
  isAssemblyItemsGridUpdated$ = this.store.select(assembliesQuery.getIsAssemblyItemsGridUpdated);
  isSaveAssemblyClicked$ = this.store.select(assembliesQuery.getIsSaveAssemblyClicked);

  splitterConfigurationForAssemblies$ = this.store.select(assembliesQuery.getSplitterConfigurationForAssemblies);
  splitterConfigurationForAssemblyBuilder$ = this.store.select(
    assembliesQuery.getSplitterConfigurationForAssemblyBuilder
  );

  loadFolders(parentFolderId: string) {
    this.store.dispatch(AssembliesActions.loadFolders({ parentFolderId }));
  }

  createFolder(newFolderName: string, parentFolderId: string) {
    this.store.dispatch(AssembliesActions.createFolder({ newFolderName, parentFolderId }));
  }

  editFolder(selectedFolder, newFolderName) {
    this.store.dispatch(AssembliesActions.editFolder({ selectedFolder, newFolderName }));
  }

  moveFolder(folderId: string, folderName: string, destinationFolderId: string) {
    this.store.dispatch(AssembliesActions.moveFolder({ folderId, folderName, destinationFolderId }));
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

  deleteFolder(folderId: string) {
    this.store.dispatch(AssembliesActions.deleteFolder({ folderId }));
  }

  selectedFolderChanged(selectedFolder: AssemblyFolder, rootFolderId: string) {
    this.store.dispatch(AssembliesActions.selectFolder({ selectedFolder, rootFolderId }));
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

  moveAssembly(assemblyId: string, destinationFolderId: string) {
    this.store.dispatch(AssembliesActions.moveAssembly({ assemblyId, destinationFolderId }));
  }

  clearInMemoryDatabase() {
    this.store.dispatch(AssembliesActions.clearInMemoryDatabase());
  }

  loadAssemblies(folderId: string) {
    this.store.dispatch(AssembliesActions.loadAssemblies({ folderId }));
  }

  getRootFolders() {
    this.store.dispatch(AssembliesActions.getRootFolders());
  }

  addExpandedFolderKey(folderKey: string) {
    this.store.dispatch(AssembliesActions.addExpandedFolderKey({ folderKey: folderKey }));
  }

  removeExpandedFolderKey(folderKey: string) {
    this.store.dispatch(AssembliesActions.removeExpandedFolderKey({ folderKey: folderKey }));
  }

  deleteAssembly(assemblyId: string) {
    this.store.dispatch(AssembliesActions.deleteAssembly({ assemblyId }));
  }

  setRootFolderId(folderId: string) {
    this.store.dispatch(AssembliesActions.setRootFolderId({ folderId }));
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

  setIsAssemblyItemsGridUpdated(isAssemblyItemsGridUpdated: boolean) {
    this.store.dispatch(AssembliesActions.setIsAssemblyItemsGridUpdated({ isAssemblyItemsGridUpdated }));
  }
  setIsSaveAssemblyClicked(isSaveAssemblyClicked: boolean) {
    this.store.dispatch(AssembliesActions.setIsSaveAssemblyClicked({ isSaveAssemblyClicked }));
  }
}
