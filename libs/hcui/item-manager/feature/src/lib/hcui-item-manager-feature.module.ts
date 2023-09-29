import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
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
  DxToolbarModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from './components/item-manager-modal/item-manager-modal.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';
import { Route, RouterModule } from '@angular/router';
import { FavoriteListsComponent } from './containers/favorite-lists/favorite-lists.component';
import { ItemManagerListComponent } from './components/item-list/item-list.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { NoItemsComponent } from './components/no-items/no-items.component';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { MyContentGuard } from './my-content.guard';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FavoriteListModalComponent } from './components/favorite-list-modal/favorite-list-modal.component';
import { FavouritesGridConfig } from './containers/favorite-lists/configuration/favourites-grid.config';
import { FavoriteItemsComponent } from './components/favorite-items/favorite-items.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedContentUnifiedSearchUiModule } from '@hcworkspace/shared/content/unified-search/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ItemListGridComponent } from './components/item-list-grid/item-list-grid.component';
import { ItemListQuantityIsCellTemplateComponent } from './components/item-list-grid/templates/item-list-quantity-is-cell-template.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { FavoriteItemsToolbarComponent } from './components/favorite-items-toolbar/favorite-items-toolbar.component';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AddFavoriteItemsPanelComponent } from './components/add-favorite-items-panel/add-favorite-items-panel.component';
import { ItemManagerFeatureConfig } from './config/item-manager-feature.config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { FavoritesNameCellTemplateComponent } from './containers/favorite-lists/templates/favorites-name-cell-template.component';

export const itemManagerRoutes: Route[] = [
  {
    path: '',
    data: { itemManagerRouteEnabled: true },
    component: ItemManagerComponent,
    children: [
      {
        path: '',
        redirectTo: 'item-library',
        pathMatch: 'full',
      },
      {
        path: 'favorites/:id',
        pathMatch: 'full',
        component: FavoriteItemsComponent,
        canActivate: [MepAuthenticateGuard],
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
          menuItemIds: ['menuFavorites', 'menuMycontent'],
        },
      },
      {
        path: 'favorites',
        component: FavoriteListsComponent,
        canActivate: [MepAuthenticateGuard],
        data: {
          breadcrumb: { skip: true },
          itemSelected: 'false',
          menuType: 'Home',
          menuItemIds: ['menuFavorites', 'menuMycontent'],
        },
      },
      {
        path: 'item-library/folders/:folderId',
        pathMatch: 'full',
        component: ItemLibraryComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard],
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
          menuItemIds: ['menuItemLibrary', 'menuMycontent'],
        },
      },
      {
        path: 'item-library/lists/:listId',
        pathMatch: 'full',
        component: ItemManagerListComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard],
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
          menuItemIds: ['menuItemLibrary', 'menuMycontent'],
        },
      },
      {
        path: 'item-library',
        component: ItemLibraryComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard],
        data: {
          breadcrumb: { skip: true },
          itemSelected: 'false',
          menuType: 'Home',
          menuItemIds: ['menuItemLibrary', 'menuMycontent'],
        },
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
    DxToolbarModule,
    TranslocoLocaleModule.forRoot(),
    FormsModule,
    RouterModule,
    DxTextBoxModule,
    SharedLegacyUiModule,
    ReactiveFormsModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedContentUnifiedSearchUiModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiCommonModule,
    NgSelectModule,
    HcuiSharedLegacyUiModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedUserInterfaceMepSliderPanelModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  providers: [
    DecimalPipe,
    FavouritesGridConfig,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
  declarations: [
    ItemManagerComponent,
    ContentPaneComponent,
    ItemManagerListComponent,
    CreateCustomItemComponent,
    ItemManagerModalComponent,
    ItemLibraryComponent,
    FavoriteListsComponent,
    ItemListGridComponent,
    NoItemsComponent,
    ItemListQuantityIsCellTemplateComponent,
    FavoriteListModalComponent,
    FavoriteItemsComponent,
    FavoriteItemsToolbarComponent,
    AddFavoriteItemsPanelComponent,
    FavoritesNameCellTemplateComponent
  ],
  exports: [ItemListQuantityIsCellTemplateComponent],
})
export class HcuiItemManagerFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
  static forRoot(config: ItemManagerFeatureConfig): ModuleWithProviders<HcuiItemManagerFeatureModule> {
    return {
      ngModule: HcuiItemManagerFeatureModule,
      providers: [{ provide: ItemManagerFeatureConfig, useValue: config }],
    };
  }
}
