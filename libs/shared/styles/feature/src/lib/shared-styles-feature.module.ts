import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { AngularSvgIconModule } from 'angular-svg-icon';
import {
  DxDataGridModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StylesOverviewComponent } from './components/styles-overview/styles-overview.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { UtilsCommonModule } from '@hcworkspace/shared-legacy-utils-common';
import { SharedUiModule } from '@hcworkspace/shared-legacy-ui';
import { NewStyleComponent } from './components/new-style/new-style.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ColorPickerModule } from 'ngx-color-picker';
import { LinePreviewTemplateComponent } from './components/styles-overview/configuration/templates/line-preview-template/line-preview-template.component';
import { StyleSelectorComponent } from './components/style-selector/style-selector.component';
import { PointStyleTemplateComponent } from './components/styles-overview/configuration/templates/point-style-template/point-style-template.component';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';

@NgModule({
  imports: [
    CommonModule,
    ColorPickerModule,
    UtilsCommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxDataGridModule,
    DxPopupModule,
    DxScrollViewModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedUiModule,
    AngularSvgIconModule,
    FormsModule,
    SharedCanvasFrameworkFeatureModule,
    NgxTrimDirectiveModule,
    DxSelectBoxModule,
    DxTextBoxModule,
  ],
  declarations: [
    StylesOverviewComponent,
    NewStyleComponent,
    LinePreviewTemplateComponent,
    StyleSelectorComponent,
    PointStyleTemplateComponent,
  ],
  exports: [StylesOverviewComponent, StyleSelectorComponent, NewStyleComponent],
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
export class SharedStylesFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
