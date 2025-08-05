
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ApiErrorComponent } from './components/apiError/apiError.component';
import { RouterModule, Routes } from '@angular/router';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';

const routes: Routes = [
  {
    path: '',
    component: ApiErrorComponent,
  },
  {
    path: 'accessDenied',
    component: AccessDeniedComponent,
  },
];
@NgModule({
  imports: [CommonModule, TranslocoModule, RouterModule.forChild(routes)],
  declarations: [ApiErrorComponent, AccessDeniedComponent],
  exports: [AccessDeniedComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedApplicationErrorFeatureModule {}
