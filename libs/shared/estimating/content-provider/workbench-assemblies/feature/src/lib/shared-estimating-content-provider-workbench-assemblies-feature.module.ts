import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { WorkbenchAssembliesApiService } from './api-services/workbench-assemblies-api.service';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: WorkbenchAssembliesApi, useExisting: WorkbenchAssembliesApiService },
  ],
})
export class SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule {}
