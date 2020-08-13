import { RouterModule, Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { TakeoffFavoritesComponent } from './components/takeoff-favorites/takeoff-favorites.component';
import { QuickTakeoffComponent } from './components/quick-takeoff/quick-takeoff.component';
import { TakeoffSearchComponent } from './components/takeoff-search/takeoff-search.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import { TakeoffAddCustomItemComponent } from './components/takeoff-add-custom-item/takeoff-add-custom-item.component';


export const estimateTakeoffRoutes: Route[] = [
  { path: '', component: EstimateTakeoffComponent }
];

export const favoriteTakeoffRoutes: Route[] = [
  { path: '', component: TakeoffFavoritesComponent }
];


@NgModule({
  imports: [CommonModule, RouterModule],
  declarations: [EstimateTakeoffComponent, TakeoffFavoritesComponent, QuickTakeoffComponent, TakeoffSearchComponent, TakeoffAuditTrailComponent, TakeoffAddCustomItemComponent]
})
export class HcuiEstimateTakeoffFeatureModule {}
