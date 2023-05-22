import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsComponent } from './components/settings/settings.component';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const settingsFeatureRoute: Route[] = [
  {
    path: '',
    component: SettingsComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(settingsFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [SettingsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ]
})
export class SxuiSettingsFeatureModule {}
