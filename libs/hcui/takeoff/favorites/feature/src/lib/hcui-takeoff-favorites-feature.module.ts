import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { FavoriteTakeoffSearchComponent } from './container/favorite-takeoff-search.component';
import { Route, RouterModule } from '@angular/router';

export const featureRoutes: Route[] = [
  {
    path: 'favorite-takeoff',
    component: FavoriteTakeoffSearchComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    RouterModule.forChild(featureRoutes),
    TranslocoModule,
  ],
  declarations: [FavoriteTakeoffSearchComponent],
  exports:[FavoriteTakeoffSearchComponent]
})
export class HcuiTakeoffFavoritesFeatureModule {}
