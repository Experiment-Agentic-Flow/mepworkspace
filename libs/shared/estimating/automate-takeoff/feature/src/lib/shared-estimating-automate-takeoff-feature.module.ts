import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { AutomateTakeoffSidePanelComponent } from './components/automate-takeoff-side-panel/automate-takeoff-side-panel.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [AutomateTakeoffSidePanelComponent],
  exports: [AutomateTakeoffSidePanelComponent],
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
export class SharedEstimatingAutomateTakeoffFeatureModule {}
