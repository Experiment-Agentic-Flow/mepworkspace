import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProvidersBuildingDataDataAccessModule } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { SharedContentProvidersTopazDataAccessModule } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { HcuiContentProvidersAssembliesDataAccessModule } from '@hcworkspace/hcui/content-providers/assemblies/data-access';
import { HcuiContentProvidersItemLibraryDataAccessModule } from '@hcworkspace/hcui/content-providers/item-library/data-access';
@NgModule({
  imports: [
    CommonModule,
    HcuiContentProvidersAssembliesDataAccessModule,
    HcuiContentProvidersItemLibraryDataAccessModule,
    SharedContentProvidersBuildingDataDataAccessModule,
    SharedContentProvidersLuckinsDataAccessModule,
    SharedContentProvidersTopazDataAccessModule
  ],
})
export class HcuiContentProvidersFeatureModule {}
