import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { DxTreeListModule } from 'devextreme-angular';
import { AssembliesComponent } from './components/assemblies/assemblies.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';

@NgModule({
  imports: [CommonModule, DxTreeListModule, AngularSplitModule],
  declarations: [FolderTreeComponent, AssembliesComponent, AssembliesContainerComponent],
})
export class CtuiAssembliesFeatureModule {}
