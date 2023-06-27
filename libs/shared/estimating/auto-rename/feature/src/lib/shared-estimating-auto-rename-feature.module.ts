import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoRenameSnapshotSelectionPanelComponent } from './components/auto-rename-snapshot-selection-panel/auto-rename-snapshot-selection-panel.component';
import { AutoRenameSelectionPreviewComponent } from './components/auto-rename-selection-preview/auto-rename-selection-preview.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AutoRenameDrawingsSelectionComponent } from './components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { AutoRenameDrawingsContainerComponent } from './containers/auto-rename-drawings-containter.component';
import { DxPopupModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSliderPanelModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [
    AutoRenameSnapshotSelectionPanelComponent,
    AutoRenameSelectionPreviewComponent,
    AutoRenameDrawingsSelectionComponent,
    AutoRenameDrawingsContainerComponent,
  ],
  exports: [AutoRenameDrawingsContainerComponent],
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
