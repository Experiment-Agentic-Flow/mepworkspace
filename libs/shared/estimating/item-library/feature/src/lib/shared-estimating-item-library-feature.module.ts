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

export const itemLibrayRoutes: Route[] = [
  {
    path: '',
    component: ItemLibraryContainerComponent,
    canDeactivate: [CanDeactivateGuard],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(itemLibrayRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentListManagementFeatureModule,
  ],
  declarations: [ItemLibraryContainerComponent],
  exports: [ItemLibraryContainerComponent],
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
