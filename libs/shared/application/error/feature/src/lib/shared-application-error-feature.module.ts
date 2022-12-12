import { NoRightsComponent } from './components/noRights/noRights.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ApiErrorComponent } from './components/apiError/apiError.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    component: ApiErrorComponent,
  },
  {
    path: 'noRights',
    component: NoRightsComponent,
  },
];
@NgModule({
  imports: [CommonModule, TranslocoModule, RouterModule.forChild(routes)],
  declarations: [ApiErrorComponent, NoRightsComponent],
  exports: [NoRightsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedApplicationErrorFeatureModule {}
