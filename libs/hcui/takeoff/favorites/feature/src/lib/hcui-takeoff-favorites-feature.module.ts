import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FavoriteTakeoffSearchComponent } from './container/favorite-takeoff-search.component';
import { Route, RouterModule } from '@angular/router';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const featureRoutes: Route[] = [
  {
    path: 'favorite-takeoff',
    component: FavoriteTakeoffSearchComponent,
    data: {
      breadcrumb: { skip: true },
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    RouterModule.forChild(featureRoutes),
    TranslocoModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  declarations: [FavoriteTakeoffSearchComponent],
  exports:[FavoriteTakeoffSearchComponent]
})
export class HcuiTakeoffFavoritesFeatureModule {}
