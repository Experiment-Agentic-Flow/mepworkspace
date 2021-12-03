import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [CommonModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedProjectsFeatureModule {}
