import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecommendedTakeoffSearchComponent } from './container/recommended-takeoff-search.component';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
  ],
  declarations: [
    RecommendedTakeoffSearchComponent
  ],
  exports: [RecommendedTakeoffSearchComponent],
})
export class HcuiTakeoffRecommendedFeatureModule {}
