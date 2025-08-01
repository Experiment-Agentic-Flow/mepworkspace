import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DxTemplateModule } from 'devextreme-angular';
import { ModelSourcesTemplateComponent } from './templates/model-sources-template.component';
import { SharedEstimatingContentProviderItemLibraryFeatureModule } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';

@NgModule({
  imports: [
    CommonModule,
    TranslocoDirective,
    TranslocoLocaleModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
    SharedEstimatingContentProviderItemLibraryFeatureModule,
    DxTemplateModule,
  ],
  declarations: [ModelSourcesTemplateComponent],
  exports: [ModelSourcesTemplateComponent],  
})
export class CtuiContentProvidersFeatureModule {}
