import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromItemManager from './+state/item-manager/item-manager.reducer';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemManagerEffects } from './+state/item-manager/item-manager.effects';
import { ItemManagerFacade } from './+state/item-manager/item-manager.facade';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';
import { ContentPaneComponent } from './components/content-pane/content-pane.component';
import { ItemListComponent } from './components/item-list/item-list.component';
import { ShareModule } from '@hcworkspace/share';
import { DxPopupModule } from 'devextreme-angular';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ItemManagerConfig } from './config/item-manager.config'
import { ItemManagerService } from './services/item-manager.service';
import { FormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from './components/itemmanagermodal/itemmanagermodal.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';
import { ItemManagerRoutingModule } from './item-manager-routing.module';
import { RouterModule, Routes } from '@angular/router';

export const itemManagerRoutes: Routes = [
  {
    path: '',
    data: {itemManagerRoutEnabled: true},
    component: ItemManagerComponent,
    children: [
      {
        path: ':folderId',
        pathMatch: 'full',
        component: ItemLibraryComponent       
      },
      {
        path: 'lists/:listId',
        pathMatch: 'full',
        component: ItemListComponent       
      },
      {
        path: 'takeofflists',
        pathMatch: 'full',
        component: ItemListComponent       
      },
      {
        path: '',
        component: ItemLibraryComponent,   
        data: { itemSelected: 'false' }    
        
      },
      
      
    ]
  }
];
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    ShareModule,
    AuthenticateModule,
    TranslocoModule,
    DxPopupModule,
    TranslocoLocaleModule.init(),
    EffectsModule.forFeature([ItemManagerEffects]),
    FormsModule,
    RouterModule
    ],
  providers: [ItemManagerFacade, ItemManagerService],
  declarations: [ItemManagerComponent, ContentPaneComponent, ItemListComponent, ItemManagerModalComponent, ItemLibraryComponent]
})
export class ItemManagerModule {

  static forRoot(config: ItemManagerConfig): ModuleWithProviders {
    return {
      ngModule: ItemManagerModule,
      providers: [{ provide: ItemManagerConfig, useValue: config }]
    };
}
}