import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxCheckBoxModule, DxContextMenuModule, DxDataGridModule, DxScrollViewModule } from 'devextreme-angular';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { MEPColumnPickerComponent } from './components/column-picker/column-picker.component';
import { featureScopeLoader, featureScopeLoaderWithOverride, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedUserInterfaceMepToolbarModule,
    DxContextMenuModule,
    DxCheckBoxModule,
    DxScrollViewModule,
    SharedUserInterfaceMepInfographicModule
  ],
  declarations:[
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective,
    MEPCellNotificationDirective,
    MEPColumnPickerComponent
  ],
  exports:[
    MEPGridComponent,
    MEPTemplateDirective,
    MEPCellNotificationDirective,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader
      },
      multi: true
    }
  ]
})
export class SharedUserInterfaceMepGridModule {
  static overrideTranslations(translations): ModuleWithProviders<SharedUserInterfaceMepGridModule> {
    return {
      ngModule: SharedUserInterfaceMepGridModule,
      providers: [{
        provide: TRANSLOCO_SCOPE,
        useValue: {
          scope: featureScopeName,
          loader: featureScopeLoaderWithOverride(translations)
        },
        multi: true
      }]
    };
  }
}