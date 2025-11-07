import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { TransitionComponent } from './containers/transition.component';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';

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
    TranslocoModule,
    TranslocoLocaleModule,
    ModusAngularComponentsModule,
    RouterModule.forChild(transitionFeatureRoutes)
  ],
  declarations: [TransitionComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalTransitionFeatureModule {}