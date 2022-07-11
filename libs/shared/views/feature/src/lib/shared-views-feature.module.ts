import { NgModule } from '@angular/core';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/styles/feature';
import { CommonModule } from '@angular/common';
import { ViewsPanelComponent } from './components/views-panel/views-panel.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { UniqueViewNameValidator } from './components/views-panel/unique-view-name.directive';
import { UniqueViewNameValidator2 } from './components/views-panel/unique-view2.directive';

@NgModule({
  imports: [
    CommonModule,
    SharedStylesFeatureModule,
    TranslocoModule,
    SharedLegacyUiModule,
    FormsModule,
    ReactiveFormsModule,
    NgxTrimDirectiveModule,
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
