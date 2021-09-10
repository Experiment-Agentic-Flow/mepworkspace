import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  declarations: [DistributorManagementComponent, DistributorsGridComponent],
})
export class SharedDistributorManagementFeatureModule {}
