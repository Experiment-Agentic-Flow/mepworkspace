import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { HasAnnotationsCellTemplateComponent } from './components/templates/has-annotations-cell-template/has-annotations-cell-template.component';
import { ScalesWithoutDropdownCellTemplateComponent } from './components/templates/scales-without-dropdown-cell-template/scales-without-dropdown-cell-template.component';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
    DxTooltipModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [HasAnnotationsCellTemplateComponent, ScalesWithoutDropdownCellTemplateComponent],
  exports: [HasAnnotationsCellTemplateComponent, ScalesWithoutDropdownCellTemplateComponent],
})
export class SharedDrawingsUiModule {}
