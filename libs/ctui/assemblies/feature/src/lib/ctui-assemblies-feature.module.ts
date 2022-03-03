import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { AssembliesComponent } from './components/assemblies/assemblies.component';
import { AngularSplitModule } from 'angular-split';

@NgModule({
  imports: [CommonModule,
    AngularSplitModule],
  declarations:[FolderTreeComponent, AssembliesComponent,AssembliesContainerComponent]
})
export class CtuiAssembliesFeatureModule {}
