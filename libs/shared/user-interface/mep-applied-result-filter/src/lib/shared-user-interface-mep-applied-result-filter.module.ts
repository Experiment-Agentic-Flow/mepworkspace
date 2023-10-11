import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPAppliedResultFilterComponent } from './components/applied-result-filter/mep-applied-result-filter.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [CommonModule, TranslocoModule, RouterModule, SharedUserInterfaceMepGridModule, SharedUserInterfaceMepChipsModule],
  declarations: [MEPAppliedResultFilterComponent],
  exports: [MEPAppliedResultFilterComponent],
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
export class SharedUserInterfaceMepAppliedResultFilterModule {}
