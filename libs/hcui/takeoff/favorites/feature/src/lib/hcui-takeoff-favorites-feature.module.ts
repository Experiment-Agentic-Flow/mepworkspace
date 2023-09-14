import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { FavoriteTakeoffSearchComponent } from './container/favorite-takeoff-search.component';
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
    HcuiTakeoffCoreFeatureModule,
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
