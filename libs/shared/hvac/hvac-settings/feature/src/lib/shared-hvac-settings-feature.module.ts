import { NgModule } from '@angular/core';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';

@NgModule({
  imports: [
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedHvacSettingsFeatureModule { }
