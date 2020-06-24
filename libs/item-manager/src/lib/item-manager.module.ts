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
import { ShareModule } from '@hcworkspace/share';
import { DxPopupModule, DxTreeListModule, DxTextBoxModule } from 'devextreme-angular';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ItemManagerConfig } from './config/item-manager.config'
import { ItemManagerService } from './services/item-manager.service';
import { FormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from './components/item-manager-modal/item-manager-modal.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';
import { RouterModule, Routes } from '@angular/router';
import { TakeoffListManagementGuard } from './services/takeoff-list.guard';
import { TakeoffListsComponent } from './containers/takeoff-lists/takeoff-lists.component';
import { TakeoffListComponent } from './components/takeoff-list/takeoff-list.component';
import { ItemManagerListComponent } from './components/item-list/item-list.component';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { ItemFilterComponent } from './components/item-filter/item-filter.component';
import { TakeoffListsResolverService } from './services/takeofflist-resolver.service';
import { UniqueItemNameDirective } from './components/item-manager-modal/unique-item-name.directive';

export const itemManagerRoutes: Routes = [
  {
    path: '',
    data: { itemManagerRouteEnabled: true },
    component: ItemManagerComponent,
    children: [
      {
        path: 'takeofflists/:id',
        pathMatch: 'full',
        component: TakeoffListComponent,
        canActivate: [TakeoffListManagementGuard],
        resolve: [TakeoffListsResolverService]
      },
      {
        path: 'takeofflists',
        component: TakeoffListsComponent,
        data: { itemSelected: 'false' },
        canActivate: [TakeoffListManagementGuard],
        resolve: [TakeoffListsResolverService]
      },

      {
        path: ':folderId',
        pathMatch: 'full',
        component: ItemLibraryComponent
      },
      {
        path: 'lists/:listId',
        pathMatch: 'full',
        component: ItemManagerListComponent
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
    DxTreeListModule,
    TranslocoLocaleModule.init(),
    EffectsModule.forFeature([ItemManagerEffects]),
    FormsModule,
    RouterModule,
    DxTextBoxModule,
    WjGridModule
  ],
  providers: [ItemManagerFacade, ItemManagerService, TakeoffListsResolverService],
  declarations: [
    ItemManagerComponent,
    ContentPaneComponent,
    ItemManagerListComponent,
    ItemManagerModalComponent,
    ItemLibraryComponent,
    TakeoffListsComponent,
    TakeoffListComponent,
    ItemFilterComponent,
    UniqueItemNameDirective
  ]
})
export class ItemManagerModule {

  static forRoot(config: ItemManagerConfig): ModuleWithProviders {
    return {
      ngModule: ItemManagerModule,
      providers: [{ provide: ItemManagerConfig, useValue: config }]
    };
  }
}
