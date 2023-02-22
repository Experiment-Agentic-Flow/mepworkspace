import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, SharedContentProviderTopazAssembliesDataAccessModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedEstimatingContentProviderTopazAssembliesFeatureModule {}
