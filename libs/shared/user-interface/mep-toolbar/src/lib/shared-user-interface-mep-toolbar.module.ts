import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepToolbarComponent } from './components/mep-toolbar/mep-toolbar.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import {RouterModule} from '@angular/router'

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    DxTooltipModule,
    TranslocoModule,
    DxPopupModule,
    TranslocoLocaleModule.forRoot(),
    RouterModule
  ],
  declarations:[
    MepToolbarComponent,
  ],
  exports:[
    MepToolbarComponent,
  ],
})
export class SharedUserInterfaceMepToolbarModule {}
