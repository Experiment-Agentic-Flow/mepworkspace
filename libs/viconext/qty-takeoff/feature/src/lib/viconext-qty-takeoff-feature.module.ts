import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffManagerOverviewComponent } from './containers/takeoff-manager-overview/takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from './components/takeoff-item-grid/takeoff-item-grid.component';

@NgModule({
  imports: [CommonModule],
  declarations: [TakeoffManagerOverviewComponent, TakeoffItemGridComponent],
})
export class ViconextQtyTakeoffFeatureModule {}
