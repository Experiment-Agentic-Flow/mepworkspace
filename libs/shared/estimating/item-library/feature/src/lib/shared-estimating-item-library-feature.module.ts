import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ItemLibraryContainerComponent } from './containers/item-library-container.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { Route, RouterModule } from '@angular/router';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { ItemLibraryListItemResolver } from './services/item-library-list-item.resolver';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { DxFileUploaderModule, DxPopupModule, DxProgressBarModule, DxTooltipModule } from 'devextreme-angular';
import { ImportItemsComponent } from './components/import-items.component';
import { ItemLibraryToolbarComponent } from './components/item-library-toolbar/item-library-toolbar.component';
import { SharedEstimatingItemLibraryDataAccessModule } from '@hcworkspace/shared/estimating/item-library/data-access';
import { TrimbleItemLibraryContainerComponent } from '@hcworkspace/shared/estimating/trimble-item-library/feature';

export const itemLibraryRoutes: Route[] = [
  {
    path: '',
    component: ItemLibraryContainerComponent,
    canDeactivate: [CanDeactivateGuard],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(itemLibraryRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentListManagementFeatureModule,
    DxPopupModule,
    DxFileUploaderModule,
    DxProgressBarModule,
    DxTooltipModule,
    ItemLibraryToolbarComponent,
    SharedEstimatingItemLibraryDataAccessModule,
    TrimbleItemLibraryContainerComponent
  ],
  declarations: [ItemLibraryContainerComponent, ImportItemsComponent],
  exports: [ItemLibraryContainerComponent, ImportItemsComponent],
  providers: [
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
