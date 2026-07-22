import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentListTreeComponent } from './components/content-list-tree/content-list-tree.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import {
  DxDropDownButtonModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule,
  DxTreeListModule,
} from 'devextreme-angular';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListContainerComponent } from './containers/content-list-container.component';
import { ContentListItemsGridComponent } from './components/content-list-items-grid/content-list-items-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { AngularSplitModule } from 'angular-split';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageContentListComponent } from './components/content-list-tree/manage-content-list/manage-content-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AddListItemComponent } from './components/add-list-item/add-list-item.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { HttpClient } from '@angular/common/http';
import { SharedUserInterfaceMepNotificationCardModule } from '@hcworkspace/shared/user-interface/mep-notification-card';
import { SanitizedItemsNotificationComponent } from './components/sanitized-items-notification/sanitized-items-notification.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedContentListManagementDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxDropDownButtonModule,
    DxTreeListModule,
    DxPopupModule,
    DxTooltipModule,
    DxToolbarModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepSliderPanelModule,
    AngularSplitModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedUserInterfaceMepNotificationCardModule,
  ],
  declarations: [
    ContentListTreeComponent,
    ContentListContainerComponent,
    ContentListItemsGridComponent,
    ManageContentListComponent,
    AddListItemComponent,
    SanitizedItemsNotificationComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [
    ContentListTreeComponent,
    ContentListContainerComponent,
    ContentListItemsGridComponent,
    ManageContentListComponent,
    SanitizedItemsNotificationComponent,
  ],
})
export class SharedContentListManagementFeatureModule {}
