import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { AnnotationLayerComponent } from './components/annotation-layer/annotation-layer.component';
import { ManageAnnotationLayerComponent } from './components/manage-annotation-layer/manage-annotation-layer.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { DxPopupModule, DxSelectBoxModule } from 'devextreme-angular';
import { NewLayerComponent } from './components/new-layer/new-layer.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { LayerSelectorComponent } from './components/layer-selector/layer-selector.component';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    DxPopupModule,
    DxSelectBoxModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    NgxTrimDirectiveModule,
  ],
  declarations: [AnnotationLayerComponent, ManageAnnotationLayerComponent, NewLayerComponent, LayerSelectorComponent],
  exports: [AnnotationLayerComponent, LayerSelectorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedLayersFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
