import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepToolbarComponent } from './components/mep-toolbar/mep-toolbar.component';
import { ToolbarTemplatesComponent } from './components/mep-toolbar/templates/toolbar-templates.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDropDownButtonModule, DxListModule, DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import {RouterModule} from '@angular/router'
import { featureScopeFactory } from './transloco.scope';
import { AngularSvgIconModule } from 'angular-svg-icon';

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    DxTooltipModule,
    TranslocoModule,
    DxPopupModule,
    TranslocoLocaleModule,
    AngularSvgIconModule,
    RouterModule,
    DxListModule,
    DxDropDownButtonModule
  ],
  declarations:[
    MepToolbarComponent,
    ToolbarTemplatesComponent,
  ],
  exports:[
    MepToolbarComponent,
    ToolbarTemplatesComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepToolbarModule {}
