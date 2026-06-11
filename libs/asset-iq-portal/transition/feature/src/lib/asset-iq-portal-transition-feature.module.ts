import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransitionComponent } from './containers/transition.component';

export const transitionFeatureRoutes: Routes = [
  {
    path: '',
    component: TransitionComponent  
  },
  {
    path: ':code',
    component: TransitionComponent  
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(transitionFeatureRoutes)
  ],
  declarations: [TransitionComponent],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AssetIqPortalTransitionFeatureModule {}