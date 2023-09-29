import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppliedResultFilterComponent } from './components/applied-result-filter/applied-result-filter.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { RouterModule } from '@angular/router';
import { FilterValuesService } from './services/filter-values-service';

@NgModule({
  imports: [CommonModule, TranslocoModule, RouterModule, SharedUserInterfaceMepChipsModule],
  declarations: [AppliedResultFilterComponent],
  exports: [AppliedResultFilterComponent],
  providers: [
    FilterValuesService,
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
