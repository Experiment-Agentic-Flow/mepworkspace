import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { SharedEstimatingItemLibraryDataAccessModule } from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxFileUploaderModule, DxPopupModule, DxProgressBarModule, DxTooltipModule } from 'devextreme-angular';
import { ImportItemsComponent } from './components/import/import-items.component';
import { ItemLibraryToolbarComponent } from './components/item-library-toolbar/item-library-toolbar.component';
import { ItemLibraryContainerComponent } from './containers/item-library/item-library-container.component';
import { TrimbleContentExplorerContainerComponent } from './containers/trimble-content-explorer-container/trimble-content-explorer-container.component';
import { ItemLibraryListItemResolver } from './services/item-library-list-item.resolver';
import { TrimbleContentExplorerSearchConfigFactory } from './containers/services/factories/trimble-content-explorer-search-config.factory';
import { featureScopeFactory } from './transloco.scope';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { WithoutFileExtensionPipe } from '@hcworkspace/shared/utilities/file';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { NgSelectModule } from '@ng-select/ng-select';

export const itemLibraryRoutes: Route[] = [
  {
    path: '',
    component: ItemLibraryContainerComponent,
    canDeactivate: [canDeactivate],
  },
];

@NgModule({
  imports: [
    SharedUserInterfaceMepToolbarModule,
    AngularSvgIconModule,
    CommonModule,
    RouterModule.forChild(itemLibraryRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentListManagementFeatureModule,
    DxPopupModule,
    DxFileUploaderModule,
    DxProgressBarModule,
    DxTooltipModule,
    NgSelectModule,
    ItemLibraryToolbarComponent,
    SharedEstimatingItemLibraryDataAccessModule,
    TrimbleContentExplorerContainerComponent,
    SharedUserInterfaceMepSpinnerModule,
    WithoutFileExtensionPipe,
    LaborHoursCellTemplateComponent
  ],
  declarations: [ItemLibraryContainerComponent, ImportItemsComponent],
  exports: [ItemLibraryContainerComponent, ImportItemsComponent],
  providers: [
    TrimbleContentExplorerSearchConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    {
      provide: CONTENT_LIST_ITEM_RESOLVER,
      useClass: ItemLibraryListItemResolver,
      multi: true,
    },
  ],
})
export class SharedEstimatingItemLibraryFeatureModule {}
