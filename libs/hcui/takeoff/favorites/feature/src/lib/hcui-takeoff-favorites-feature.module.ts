import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { FavoriteTakeoffComponent } from './container/favorite-takeoff.component';
import { Route, RouterModule } from '@angular/router';

export const featureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: FavoriteTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    SharedContentUnifiedSearchFeatureModule,
    RouterModule.forChild(featureRoutes),
    TranslocoModule,
  ],
  declarations: [FavoriteTakeoffComponent],
  exports:[FavoriteTakeoffComponent]
})
export class HcuiTakeoffFavoritesFeatureModule {}
