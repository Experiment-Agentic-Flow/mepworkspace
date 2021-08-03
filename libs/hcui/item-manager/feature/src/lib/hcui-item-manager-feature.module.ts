import { NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { NgSelectModule } from '@ng-select/ng-select';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';
import { ContentPaneComponent } from './components/content-pane/content-pane.component';
import {
  DxPopupModule,
  DxTreeListModule,
  DxTextBoxModule,
  DxFormModule,
  DxButtonModule,
  DxValidationSummaryModule,
  DxListModule,
  DxDataGridModule,
  DxSelectBoxModule,
  DxValidationGroupModule,
  DxValidatorModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from './components/item-manager-modal/item-manager-modal.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';
import { RouterModule, Routes } from '@angular/router';
import { FavoriteListsComponent } from './containers/favorite-lists/favorite-lists.component';
import { ItemManagerListComponent } from './components/item-list/item-list.component';
import { UniqueItemNameDirective } from './components/item-manager-modal/unique-item-name.directive';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { NoItemsComponent } from './components/no-items/no-items.component';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { NavigationSidebarComponent } from './components/navigation-sidebar/navigation-sidebar.component';
import { MyContentGuard } from './my-content.guard';
import { FilterGroupingEditToolbarComponent } from './components/filter-grouping-edit-toolbar/filter-grouping-edit-toolbar.component';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { FavoriteListModalComponent } from './components/favorite-list-modal/favorite-list-modal.component';
import { FavouritesGridConfig } from './containers/favorite-lists/configuration/favourites-grid.config';
import { FavoriteItemsComponent } from './components/favorite-items/favorite-items.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MenuType } from '@hcworkspace/data-models/estimate-models';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ItemListGridComponent } from './components/item-list-grid/item-list-grid.component';
import { ItemListQuantityIsCellTemplateComponent } from './components/item-list-grid/templates/item-list-quantity-is-cell-template.component';

export const itemManagerRoutes: Routes = [
  {
    path: '',
    data: { itemManagerRouteEnabled: true },
    component: ItemManagerComponent,
    children: [
      {
        path: 'favorites/:id',
        pathMatch: 'full',
        component: FavoriteItemsComponent,
        canActivate: [FeatureFlagGuard, MepAuthenticateGuard],
        data: {
          featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: 'estimates' },
          menuType: MenuType.Home,
        },
      },
      {
        path: 'favorites',
        component: FavoriteListsComponent,
        canActivate: [FeatureFlagGuard, MepAuthenticateGuard],
        data: {
          itemSelected: 'false',
          featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: 'estimates' },
          menuType: MenuType.Home,
        },
      },

      {
        path: ':folderId',
        pathMatch: 'full',
        component: ItemLibraryComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard],
        data: {
          menuType: MenuType.Home,
        },
      },
      {
        path: 'lists/:listId',
        pathMatch: 'full',
        component: ItemManagerListComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard],
        data: {
          menuType: MenuType.Home,
        },
      },

      {
        path: '',
        component: ItemLibraryComponent,
        data: { itemSelected: 'false' },
      },
    ],
  },
];
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    DxPopupModule,
    DxTreeListModule,
    DxFormModule,
    DxButtonModule,
    DxTextBoxModule,
    DxValidatorModule,
    DxValidationSummaryModule,
    DxValidationGroupModule,
    DxButtonModule,
    DxListModule,
    DxDataGridModule,
    DxSelectBoxModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    RouterModule,
    DxTextBoxModule,
    SharedUiModule,
    ReactiveFormsModule,
    SharedContentSearchFeatureModule,
    SharedContentSearchUiModule,
    UtilsCommonModule,
    UiCommonModule,
    NgSelectModule,
    HcuiSharedUiModule,
    SharedContentSearchFeatureModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule
  ],
  providers: [
    DecimalPipe,
    FavouritesGridConfig
  ],
  declarations: [
    ItemManagerComponent,
    ContentPaneComponent,
    ItemManagerListComponent,
    CreateCustomItemComponent,
    ItemManagerModalComponent,
    ItemLibraryComponent,
    FavoriteListsComponent,
    UniqueItemNameDirective,
    ItemListGridComponent,
    NoItemsComponent,
    ItemListQuantityIsCellTemplateComponent,
    NavigationSidebarComponent,
    FilterGroupingEditToolbarComponent,
    FavoriteListModalComponent,
    FavoriteItemsComponent,
  ],
  exports: [
    ItemListQuantityIsCellTemplateComponent
  ]
})
export class HcuiItemManagerFeatureModule {}
