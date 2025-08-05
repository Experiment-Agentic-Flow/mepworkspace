import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffEstimateAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { MepNoDataPlaceholderComponent} from '@hcworkspace/shared/user-interface/mep-no-data-placeholder'
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { EstimateAssembliesGridComponent } from './components/estimate-assemblies-grid/estimate-assemblies-grid.component';
import { EstimateAssembliesTakeoffContainerComponent } from './components/containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    DxDataGridModule,
    SharedUserInterfaceMepGridModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffEstimateAssembliesDataAccessModule,
    ReactiveFormsModule,
    SharedEstimatingUserInterfaceContentModule,
    TranslocoLocaleModule,
    HcuiTakeoffAssembliesFeatureModule,
    MepNoDataPlaceholderComponent
  ],
  declarations: [
    EstimateAssembliesGridComponent,
    EstimateAssembliesTakeoffContainerComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [EstimateAssembliesGridComponent, EstimateAssembliesTakeoffContainerComponent],
})
export class HcuiTakeoffEstimateAssembliesFeatureModule {}
