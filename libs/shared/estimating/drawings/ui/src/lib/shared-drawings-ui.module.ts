import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxTemplateModule } from 'devextreme-angular';
import { HasAnnotationsCellTemplateComponent } from './components/templates/has-annotations-cell-template/has-annotations-cell-template.component';
import { ScalesWithoutDropdownCellTemplateComponent } from './components/templates/scales-without-dropdown-cell-template/scales-without-dropdown-cell-template.component';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';
import { ShowHidePreviousVersionsCellTemplateComponent } from './components/templates/show-hide-previous-versions-cell-template/show-hide-previous-versions-cell-template.component';
import { DownloadPreviousVersionCellTemplateComponent } from './components/templates/download-previous-version-cell-template/download-previous-version-cell-template.component';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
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
  declarations: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent,
    ScalesWithoutDropdownCellTemplateComponent,
    ShowHidePreviousVersionsCellTemplateComponent,
    DownloadPreviousVersionCellTemplateComponent
  ],
  exports: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent,
    ScalesWithoutDropdownCellTemplateComponent,
    ShowHidePreviousVersionsCellTemplateComponent,
    DownloadPreviousVersionCellTemplateComponent
  ],
})
export class SharedDrawingsUiModule {}
