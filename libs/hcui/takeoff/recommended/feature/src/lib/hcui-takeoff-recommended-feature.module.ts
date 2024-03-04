import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecommendedTakeoffSearchComponent } from './container/recommended-takeoff-search.component';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    HcuiTakeoffCustomItemsFeatureModule,
  ],
  declarations: [
    RecommendedTakeoffSearchComponent
  ],
  exports: [RecommendedTakeoffSearchComponent],
})
export class HcuiTakeoffRecommendedFeatureModule {}
