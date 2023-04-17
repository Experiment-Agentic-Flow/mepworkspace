import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepTreeComponent } from './components/mep-tree/mep-tree.component';
import { DxTemplateModule, DxTreeViewModule } from 'devextreme-angular';
import { TreeTemplatesComponent } from './components/mep-tree/templates/tree-templates.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';

@NgModule({
  imports: [
    CommonModule,
    DxTreeViewModule,
    DxTemplateModule,
    SharedUserInterfaceMepToolbarModule,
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
