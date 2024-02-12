import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecommendedTakeoffSearchComponent } from './container/recommended-takeoff-search.component';

@NgModule({
  imports: [CommonModule],
  declarations: [
    RecommendedTakeoffSearchComponent
  ],
  exports: [RecommendedTakeoffSearchComponent],
})
export class HcuiTakeoffRecommendedFeatureModule {}
