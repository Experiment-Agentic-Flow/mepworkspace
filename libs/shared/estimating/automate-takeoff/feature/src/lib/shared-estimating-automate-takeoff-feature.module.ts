import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AutomateTakeoffSidePanelComponent } from './components/automate-takeoff-side-panel/automate-takeoff-side-panel.component';

@NgModule({
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepSliderPanelModule],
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
