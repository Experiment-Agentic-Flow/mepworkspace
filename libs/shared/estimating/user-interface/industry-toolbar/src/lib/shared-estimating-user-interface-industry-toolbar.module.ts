import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxToolbarModule } from 'devextreme-angular';
import { IndustryToolbarComponent } from './components/industry-toolbar/industry-toolbar.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    AngularSvgIconModule.forRoot(),
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [IndustryToolbarComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [IndustryToolbarComponent],
})
export class SharedEstimatingUserInterfaceIndustryToolbarModule {}
