import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { HcuiSplitPrimaryDrawingDataAccessModule } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { SplitPrimaryDrawingButtonComponent } from './components/split-primary-drawing-button/split-primary-drawing-button.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxTooltipModule,
    HcuiSplitPrimaryDrawingDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
  ],
  declarations: [SplitPrimaryDrawingButtonComponent],
  exports: [SplitPrimaryDrawingButtonComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiSplitPrimaryDrawingFeatureModule {}
