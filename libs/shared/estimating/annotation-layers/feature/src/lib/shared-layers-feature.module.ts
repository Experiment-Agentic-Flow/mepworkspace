import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxPopupModule, DxSelectBoxModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { AnnotationLayerComponent } from './components/annotation-layer/annotation-layer.component';
import { CreateEditLayerTemplateComponent } from './components/create-edit-layer-template/create-edit-layer-template.component';
import { ImportLayersFromLayerTemplateComponent } from './components/import-layer-templates/import-layers-from-layer-template.component';
import { LayerSelectorComponent } from './components/layer-selector/layer-selector.component';
import { LayerTemplatesComponent } from './components/layer-templates/layer-templates.component';
import { ManageAnnotationLayerComponent } from './components/manage-annotation-layer/manage-annotation-layer.component';
import { NewLayerComponent } from './components/new-layer/new-layer.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxTooltipModule,
    DxTagBoxModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    NgxTrimDirectiveModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    AnnotationLayerComponent,
    ManageAnnotationLayerComponent,
    NewLayerComponent,
    LayerSelectorComponent,
    LayerTemplatesComponent,
    CreateEditLayerTemplateComponent,
    ImportLayersFromLayerTemplateComponent,
  ],
  exports: [AnnotationLayerComponent, LayerSelectorComponent, LayerTemplatesComponent, ManageAnnotationLayerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedLayersFeatureModule {}
