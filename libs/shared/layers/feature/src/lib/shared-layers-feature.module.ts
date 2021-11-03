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
import { DxPopupModule } from 'devextreme-angular';
import { NewLayerComponent } from './components/new-layer/new-layer.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    DxPopupModule,
    SharedUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule
  ],
  declarations: [AnnotationLayerComponent, ManageAnnotationLayerComponent, NewLayerComponent],
  exports: [AnnotationLayerComponent],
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
