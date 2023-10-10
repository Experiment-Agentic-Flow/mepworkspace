import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EstimateGridComponent } from './components/estimate-grid/estimate-grid.component';

export const sharedEstimatesFeatureScopeName = 'mepEstimates';

@NgModule({
  imports: [
    CommonModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
  ],
  declarations: [EstimateGridComponent],
  exports: [EstimateGridComponent],
})
export class SharedEstimatingEstimatesFeatureModule {}
