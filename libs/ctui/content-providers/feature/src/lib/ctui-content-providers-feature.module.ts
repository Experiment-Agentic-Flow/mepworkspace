import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DxTemplateModule } from 'devextreme-angular';
import { ModelSourcesTemplateComponent } from './templates/model-sources-template.component';

@NgModule({
  imports: [
    CommonModule,
    TranslocoDirective,
    TranslocoLocaleModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
    DxTemplateModule,
  ],
  declarations: [ModelSourcesTemplateComponent],
  exports: [ModelSourcesTemplateComponent],  
})
export class CtuiContentProvidersFeatureModule {}
