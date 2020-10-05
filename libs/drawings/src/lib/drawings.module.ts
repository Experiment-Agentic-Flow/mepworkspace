import { NgModule, ModuleWithProviders } from '@angular/core'
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgSelectModule } from '@ng-select/ng-select';
import {
  DxPopupModule,
  DxTemplateModule,
  DxFileUploaderModule,
  DxLoadIndicatorModule,
  DxButtonModule,
  DxSelectBoxModule,
  DxListModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxDataGridModule,
  DxScrollViewModule
} from 'devextreme-angular';

import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialState as drawingsInitialState, drawingsReducer } from './+state/drawings.reducer';
import { DrawingsEffects } from './+state/drawings.effects';
import { DrawingsFacade } from './+state/drawings.facade';
import { DrawingsConfig } from '../../../hcui/drawings/data-access/src/lib/config/drawings.config';
import { DrawingsService } from '../../../hcui/drawings/data-access/src/lib/services/drawings.service';
import { DrawingSelectComponent } from './components/drawing-select/drawing-select.component';
import { DrawingListItemComponent } from './components/drawing-list-item/drawing-list-item.component';
import { ScalesService } from '../../../hcui/drawings/data-access/src/lib/services/scales.service';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { ShareModule } from '@hcworkspace/share';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { UniqueDrawingNameValidatorDirective } from './components/drawing-list-item/unique-drawing-name.directive';
import { ManageDrawingsComponent } from './components/manage-drawings/manage-drawings.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { TranslocoModule } from '@ngneat/transloco';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingComponent, canActivate: [MepAuthGuard] }
];

@NgModule({
  imports: [
    FeatureToggleModule,
    ShareModule,
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    BrowserAnimationsModule,
    UtilsCommonModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxFileUploaderModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    NgSelectModule,
    DxDataGridModule,
    StoreModule.forFeature('drawings', drawingsReducer, { initialState: drawingsInitialState }),
    EffectsModule.forFeature([DrawingsEffects]),
    TranslocoModule,
    EstimateModelsModule
  ],
  providers : [
    DrawingsFacade,
    DrawingsService,
    ScalesService
  ],
  declarations: [
    DrawingSelectComponent, DrawingScaleComponent, DrawingRotationComponent, DrawingListComponent, FileUploadComponent,
    DrawingComponent, FileUploadComponent, DrawingListComponent, DrawingSelectComponent,
    DrawingListItemComponent, DrawingScaleComponent, DrawingRotationComponent, UniqueDrawingNameValidatorDirective, ManageDrawingsComponent],
  exports : [
    DrawingSelectComponent, DrawingScaleComponent, DrawingRotationComponent, DrawingListComponent, FileUploadComponent, DrawingSelectComponent
  ]

})
export class DrawingsModule {
  static forRoot(config: DrawingsConfig): ModuleWithProviders<DrawingsModule> {
    return {
      ngModule: DrawingsModule,
      providers: [{ provide: DrawingsConfig, useValue: config }]
    };
  }
}
