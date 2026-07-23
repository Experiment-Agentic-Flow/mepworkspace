import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

import { AutoRenameSnapshotSelectionPanelComponent } from './components/auto-rename-snapshot-selection-panel/auto-rename-snapshot-selection-panel.component';
import { AutoRenameSelectionPreviewComponent } from './components/auto-rename-selection-preview/auto-rename-selection-preview.component';
import { AutoRenameDrawingsSelectionComponent } from './components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { DrawingsSelectionGridComponent } from './components/auto-rename-drawings-selection/drawings-selection-grid/drawings-selection-grid.component';
import { DrawingsRenameReviewPopupComponent } from './components/drawings-rename-review-popup/drawings-rename-review-popup.component';
import { DrawingsRenameReviewGridComponent } from './components/drawings-rename-review-popup/drawings-rename-review-grid/drawings-rename-review-grid.component';
import { AutoRenameDrawingsContainerComponent } from './containers/auto-rename-drawings-containter.component';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AutoRenameResultCellTemplateComponent } from './components/drawings-rename-review-popup/drawings-rename-review-grid/templates/auto-rename-cell-template/auto-rename-result-cell-template.component';
import { AutoRenameResultEditCellTemplateComponent } from './components/drawings-rename-review-popup/drawings-rename-review-grid/templates/auto-rename-edit-cell-template/auto-rename-result-edit-cell-template.component';
import { SharedEstimatingAutoRenameDataAccessModule } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxTooltipModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSnackbarModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingAutoRenameDataAccessModule,
    DrawingFullNameCellTemplateComponent,
    DrawingFullNamePipe,
  ],
  declarations: [
    AutoRenameDrawingsContainerComponent,
    AutoRenameSnapshotSelectionPanelComponent,
    AutoRenameSelectionPreviewComponent,
    AutoRenameDrawingsSelectionComponent,
    DrawingsRenameReviewPopupComponent,
    DrawingsRenameReviewGridComponent,
    DrawingsSelectionGridComponent,
    AutoRenameResultCellTemplateComponent,
    AutoRenameResultEditCellTemplateComponent,
  ],
  exports: [AutoRenameDrawingsContainerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingAutoRenameFeatureModule {}
