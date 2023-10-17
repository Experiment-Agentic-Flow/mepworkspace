import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentListTreeComponent } from './components/content-list-tree/content-list-tree.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { DxPopupModule, DxToolbarModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListContainerComponent } from './containers/content-list-container.component';
import { ContentListGridComponent } from './components/content-list-grid/content-list-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { AngularSplitModule } from 'angular-split';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageContentListComponent } from './components/content-list-tree/manage-content-list/manage-content-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AddListItemContainerComponent } from './containers/add-list-item-container.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { HttpClient } from '@angular/common/http';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedContentListManagementDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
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
    SharedContentUnifiedSearchFeatureModule
  ],
  declarations: [ContentListTreeComponent, ContentListContainerComponent, ContentListGridComponent, ManageContentListComponent, AddListItemContainerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
  exports: [ContentListTreeComponent, ContentListContainerComponent, ContentListGridComponent, ManageContentListComponent],
})
export class SharedContentListManagementFeatureModule {}
