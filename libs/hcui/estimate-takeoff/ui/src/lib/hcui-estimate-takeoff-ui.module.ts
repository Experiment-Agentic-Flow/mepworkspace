import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './componets/takeoff-toolbar/takeoff-toolbar.component';
import { DxToolbarModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, DxToolbarModule, RouterModule, TranslocoModule, TranslocoLocaleModule.init()],
  declarations: [TakeoffToolbarComponent],
  exports: [TakeoffToolbarComponent]
})
export class HcuiEstimateTakeoffUiModule {}
