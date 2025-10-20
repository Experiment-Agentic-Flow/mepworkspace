import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { TransitionComponent } from './components/transition/transition.component';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';

export const loginFeatureRoutes: Routes = [
  {
    path: AdminAssistPortalRoutes.login,
    component: LoginComponent,
  },
  {
    path: AdminAssistPortalRoutes.transition,
    component: TransitionComponent  
  },
  {
    path: `${AdminAssistPortalRoutes.transition}/:code`,
    component: TransitionComponent  
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    ModusAngularComponentsModule,
    RouterModule.forChild(loginFeatureRoutes)
  ],
  declarations: [LoginComponent, TransitionComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalLoginFeatureModule {}
