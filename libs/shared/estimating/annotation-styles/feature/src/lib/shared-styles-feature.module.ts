import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { AngularSvgIconModule } from 'angular-svg-icon';
import {
  DxDataGridModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { StylesOverviewComponent } from './components/styles-overview/styles-overview.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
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
    SharedLegacyUtilsCommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    DxDataGridModule,
    DxPopupModule,
    DxScrollViewModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
    AngularSvgIconModule,
    FormsModule,
    SharedCanvasFrameworkFeatureModule,
    NgxTrimDirectiveModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxTagBoxModule,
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
