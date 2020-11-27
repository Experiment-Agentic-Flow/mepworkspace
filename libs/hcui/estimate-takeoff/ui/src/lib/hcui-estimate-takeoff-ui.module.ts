import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { TakeoffItemDetailsComponent } from './components/takeoff-item-details/takeoff-item-details.component';

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    AngularSvgIconModule
  ],
  declarations: [TakeoffToolbarComponent, TakeoffItemDetailsComponent],
  exports: [TakeoffToolbarComponent]
})
export class HcuiEstimateTakeoffUiModule {}
