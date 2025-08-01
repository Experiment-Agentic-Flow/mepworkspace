import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { IndustryToolbarComponent } from './components/industry-toolbar/industry-toolbar.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [IndustryToolbarComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [IndustryToolbarComponent],
})
export class SharedEstimatingUserInterfaceIndustryToolbarModule {}
