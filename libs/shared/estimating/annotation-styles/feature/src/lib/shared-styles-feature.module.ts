import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxCheckBoxModule,
  DxDataGridModule,
  DxListModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { ColorPickerModule } from 'ngx-color-picker';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { AddCompanyStylesComponent } from './components/add-company-styles/add-company-styles.component';
import { NewStyleComponent } from './components/new-style/new-style.component';
import { StyleSelectorComponent } from './components/style-selector/style-selector.component';
import { LinePreviewTemplateComponent } from './components/styles-overview/configuration/templates/line-preview-template/line-preview-template.component';
import { PointStyleTemplateComponent } from './components/styles-overview/configuration/templates/point-style-template/point-style-template.component';
import { StylesOverviewComponent } from './components/styles-overview/styles-overview.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    ColorPickerModule,
    SharedLegacyUtilsCommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepToolbarModule,
    DxDataGridModule,
    DxPopupModule,
    DxScrollViewModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
    SharedStylesDataAccessModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    FormsModule,
    SharedCanvasFrameworkFeatureModule,
    NgxTrimDirectiveModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxTagBoxModule,
    DxListModule,
    DxCheckBoxModule,
    DxTooltipModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    StylesOverviewComponent,
    NewStyleComponent,
    AddCompanyStylesComponent,
    LinePreviewTemplateComponent,
    StyleSelectorComponent,
    PointStyleTemplateComponent,
  ],
  exports: [StylesOverviewComponent, StyleSelectorComponent, NewStyleComponent, AddCompanyStylesComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedStylesFeatureModule {}
