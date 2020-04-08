import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';
import { ContentPaneComponent } from './components/content-pane/content-pane.component';
import { MepFeatureGuard } from '@hcworkspace/mepfeature';
import { ItemManagerGuard } from './services/item-manager.guard';
import { ItemListComponent } from './components/item-list/item-list.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';


export const itemManagerRoutes: Routes = [
  {
    path: '',
    component: ItemManagerComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: ItemLibraryComponent,   
        data: { itemSelected: 'false' }    
        
      },
      {
        path: 'itemmanager/:folderId',
        component: ItemLibraryComponent       
      },
      {
        path: 'itemmanager/lists/:listId',
        component: ItemListComponent       
      },
      
      
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(itemManagerRoutes)
  ],
  exports: [
    RouterModule
  ]
})
export class ItemManagerRoutingModule { }


/*
Copyright Google LLC. All Rights Reserved.
Use of this source code is governed by an MIT-style license that
can be found in the LICENSE file at http://angular.io/license
*/