import { HcuiEstimateTakeoffUiModule, TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { RouterModule, Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { TakeoffFavoritesComponent } from './components/takeoff-favorites/takeoff-favorites.component';


export const estimateTakeoffRoutes: Route[] = [
  { path: '', component: EstimateTakeoffComponent }
];

export const favoriteTakeoffRoutes: Route[] = [
  { path: '', component: TakeoffFavoritesComponent }
];


@NgModule({
  imports: [CommonModule, RouterModule,  HcuiEstimateTakeoffUiModule],
  declarations: [EstimateTakeoffComponent, TakeoffFavoritesComponent]
})
export class HcuiEstimateTakeoffFeatureModule {}
