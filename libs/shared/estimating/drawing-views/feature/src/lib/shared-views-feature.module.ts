import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { ViewsPanelComponent } from './components/views-panel/views-panel.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    SharedStylesFeatureModule,
    TranslocoModule,
    SharedLegacyUiModule,
    FormsModule,
    ReactiveFormsModule,
    NgxTrimDirectiveModule,
    SharedUserInterfaceMepSpinnerModule,
    DrawingFullNamePipe,
  ],
  declarations: [ViewsPanelComponent],
  exports: [ViewsPanelComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedViewsFeatureModule {}
