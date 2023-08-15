import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';
import { HasAnnotationsCellTemplateComponent } from './components/templates/has-annotations-cell-template/has-annotations-cell-template.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ScalesWithoutDropdownCellTemplateComponent } from './components/templates/scales-without-dropdown-cell-template/scales-without-dropdown-cell-template.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    AngularSvgIconModule.forRoot(),
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent,
    ScalesWithoutDropdownCellTemplateComponent,
  ],
  exports: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent,
    ScalesWithoutDropdownCellTemplateComponent,
  ],
})
export class SharedDrawingsUiModule {}
