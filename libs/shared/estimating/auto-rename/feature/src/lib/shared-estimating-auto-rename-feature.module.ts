import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { AutoRenameSnapshotSelectionPanelComponent } from './components/auto-rename-snapshot-selection-panel/auto-rename-snapshot-selection-panel.component';
import { AutoRenameSelectionPreviewComponent } from './components/auto-rename-selection-preview/auto-rename-selection-preview.component';
import { AutoRenameDrawingsSelectionComponent } from './components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { DrawingsSelectionGridComponent } from './components/drawings-selection-grid/drawings-selection-grid.component';
import { AutoRenameDrawingsContainerComponent } from './containers/auto-rename-drawings-containter.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSnackbarModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [
    AutoRenameDrawingsContainerComponent,
    AutoRenameSnapshotSelectionPanelComponent,
    AutoRenameSelectionPreviewComponent,
    AutoRenameDrawingsSelectionComponent,
    DrawingsSelectionGridComponent,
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
