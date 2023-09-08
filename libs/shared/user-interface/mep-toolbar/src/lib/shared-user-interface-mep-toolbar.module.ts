import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepToolbarComponent } from './components/mep-toolbar/mep-toolbar.component';
import { ToolbarTemplatesComponent } from './components/mep-toolbar/templates/toolbar-templates.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import {RouterModule} from '@angular/router'
import { featureScopeLoader, featureScopeName } from './transloco.scope';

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
    ToolbarTemplatesComponent,
  ],
  exports:[
    MepToolbarComponent,
    ToolbarTemplatesComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepToolbarModule {}
