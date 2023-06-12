import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingAutoRenameSidePanelComponent } from './components/auto-rename-drawing-side-panel/auto-rename-drawing-side-panel.component';
import { AutoRenameSelectionPreviewComponent } from './components/auto-rename-selection-preview/auto-rename-selection-preview.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepSliderPanelModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot()
  ],
  declarations: [DrawingAutoRenameSidePanelComponent, AutoRenameSelectionPreviewComponent],
  exports: [DrawingAutoRenameSidePanelComponent, AutoRenameSelectionPreviewComponent],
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
export class SharedEstimatingAutoRenameFeatureModule {}
