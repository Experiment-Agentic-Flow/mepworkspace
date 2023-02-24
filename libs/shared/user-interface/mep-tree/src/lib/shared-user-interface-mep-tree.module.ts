import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepTreeComponent } from './components/mep-tree/mep-tree.component';
import { DxTreeViewModule } from 'devextreme-angular';
import { TreeTemplatesComponent } from './components/mep-tree/templates/tree-templates.component';

@NgModule({
  imports: [
    CommonModule,
    DxTreeViewModule,
  ],
  declarations:[
    MepTreeComponent,
    TreeTemplatesComponent
  ],
  exports:[
    MepTreeComponent,
    TreeTemplatesComponent
  ]
})
export class SharedUserInterfaceMepTreeModule {}
