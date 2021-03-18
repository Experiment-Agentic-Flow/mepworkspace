import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProcurmentListsComponent } from './procurment-lists/procurment-lists.component';
import { ProcurmentListsPanelComponent } from './procurment-lists-panel/procurment-lists-panel.component';

@NgModule({
  imports: [CommonModule],
  declarations: [ProcurmentListsComponent, ProcurmentListsPanelComponent],
})
export class HcuiProcurmentListsFeatureModule {}
