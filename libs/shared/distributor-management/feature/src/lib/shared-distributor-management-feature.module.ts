import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { NoDistributorsComponent } from './components/no-distributors/no-distributors.component';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule, TranslocoModule],
  declarations: [DistributorManagementComponent, DistributorsGridComponent, NoDistributorsComponent],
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
}
