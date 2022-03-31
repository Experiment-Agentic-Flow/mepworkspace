import { NgModule } from '@angular/core';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/styles/feature';
import { CommonModule } from '@angular/common';
import { ViewsPanelComponent } from './components/views-panel/views-panel.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUiModule } from '@hcworkspace/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    SharedStylesFeatureModule,
    TranslocoModule,
    SharedUiModule
  ],
  declarations: [ViewsPanelComponent],
  exports: [ViewsPanelComponent],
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
export class SharedViewsFeatureModule {}
