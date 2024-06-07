import { NgModule } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { featureScopeFactory } from './transloco.scope';
import { ExportOverlayPopupComponent } from './components/export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from './components/overlay-settings/overlay-settings.component';
import { SaveOverlayModalComponent } from './components/save-overlay-modal/save-overlay-modal.component';
import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareApiService } from '../../../data-access/src/lib/api-services/drawing-compare-api.service';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ScrollingModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxListModule,
    DxContextMenuModule,
    DxTooltipModule,
    NgSelectModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepInfographicModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceDirectivesModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedPlatformProjectFilesFeatureModule,
  ],
  declarations: [
    ExportOverlayPopupComponent,
    OverlaySettingsComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
    DrawingCompareSidePanelComponent,
    CompareDrawingsListComponent,
    CompareDrawingsToolbarComponent,
  ],
  exports: [
    ExportOverlayPopupComponent,
    OverlaySettingsComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
    DrawingCompareSidePanelComponent,
    CompareDrawingsListComponent,
    CompareDrawingsToolbarComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    {provide: DrawingCompareApi , useExisting: DrawingCompareApiService}
  ],
})

export class SharedEstimatingDrawingCompareFeatureModule {}
{}
