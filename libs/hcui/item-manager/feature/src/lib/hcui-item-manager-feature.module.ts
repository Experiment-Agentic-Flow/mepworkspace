import { NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { NgSelectModule } from '@ng-select/ng-select';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';
import { ContentPaneComponent } from './components/content-pane/content-pane.component';
import { ShareModule } from '@hcworkspace/share';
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
  DxValidatorModule
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from './components/item-manager-modal/item-manager-modal.component';
import { ItemLibraryComponent } from './containers/item-library/item-library.component';
import { RouterModule, Routes } from '@angular/router';
import { TakeoffListsComponent } from './containers/takeoff-lists/takeoff-lists.component';
import { TakeoffListComponent } from './components/takeoff-list/takeoff-list.component';
import { ItemManagerListComponent } from './components/item-list/item-list.component';
import { TakeoffListsResolverService } from './services/takeofflist-resolver.service';
import { UniqueItemNameDirective } from './components/item-manager-modal/unique-item-name.directive';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { NoItemsComponent } from './components/no-items/no-items.component';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { NavigationSidebarComponent } from './components/navigation-sidebar/navigation-sidebar.component';
import { MyContentGuard } from './my-content.guard';
import { FilterGroupingEditToolbarComponent } from './components/filter-grouping-edit-toolbar/filter-grouping-edit-toolbar.component';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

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
        canActivate: [FeatureFlagGuard, MepAuthenticateGuard],
        resolve: [TakeoffListsResolverService],
        data: { featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: 'estimates' } }
      },
      {
        path: 'takeofflists',
        component: TakeoffListsComponent,
        data: { itemSelected: 'false', featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: 'estimates' } },
        canActivate: [FeatureFlagGuard, MepAuthenticateGuard],
        resolve: [TakeoffListsResolverService]
      },

      {
        path: ':folderId',
        pathMatch: 'full',
        component: ItemLibraryComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard]
      },
      {
        path: 'lists/:listId',
        pathMatch: 'full',
        component: ItemManagerListComponent,
        canActivate: [MyContentGuard, MepAuthenticateGuard]
      },

      {
        path: '',
        component: ItemLibraryComponent,
        data: { itemSelected: 'false' }
      }
    ]
  }
];
@NgModule({
  imports: [
    CommonModule,
    ShareModule,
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
    UtilsCommonModule,
    UiCommonModule,
    NgSelectModule,
    HcuiSharedUiModule,
    FeatureToggleModule
  ],
  providers: [TakeoffListsResolverService, DecimalPipe],
  declarations: [
    ItemManagerComponent,
    ContentPaneComponent,
    ItemManagerListComponent,
    CreateCustomItemComponent,
    ItemManagerModalComponent,
    ItemLibraryComponent,
    TakeoffListsComponent,
    TakeoffListComponent,
    UniqueItemNameDirective,
    NoItemsComponent,
    NavigationSidebarComponent,
    FilterGroupingEditToolbarComponent
  ]
})
export class HcuiItemManagerFeatureModule {}
