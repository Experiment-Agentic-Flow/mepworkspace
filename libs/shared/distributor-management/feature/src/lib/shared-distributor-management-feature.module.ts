import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import {
  overrideTranslations,
  scopeLoader,
  scopeName,
} from 'libs/shared/content-search/feature/src/lib/transloco.scope';
import { DistributorsGridConfig } from './components/distributors-grid/configuration/distributors-grid.config';
import { DistributorsGridColumnDefinition } from './components/distributors-grid/configuration/distributors-grid-column-definition';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule, TranslocoModule],
  declarations: [DistributorManagementComponent, DistributorsGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedDistributorManagementFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
  static forRoot(config: DistributorsGridConfig): ModuleWithProviders<SharedDistributorManagementFeatureModule> {
    return {
      ngModule: SharedDistributorManagementFeatureModule,
      providers: [{ provide: DistributorsGridConfig, useValue: config}, 
      DistributorsGridColumnDefinition],
    };
  }
}
