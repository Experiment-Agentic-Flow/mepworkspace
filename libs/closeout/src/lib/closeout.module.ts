
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CloseoutComponent } from './containers/closeout/closeout.component';
import { LaborComponent } from './components/labor/labor.component';
import { CorrectionFactoringComponent } from './components/labor/correction-factoring/correction-factoring.component';
import { PerformanceFactoringComponent } from './components/labor/performance-factoring/performance-factoring.component';
import { LaborRatesComponent } from './components/labor/labor-rates/labor-rates.component';
import { IncidentalLaborComponent } from './components/labor/incidental-labor/incidental-labor.component';
import { IndirectLaborComponent } from './components/labor/indirect-labor/indirect-labor.component';
import { EquipmentComponent } from './components/equipment/equipment.component';
import { SubContractorsComponent } from './components/sub-contractors/sub-contractors.component';
import { FinalPricingComponent } from './components/final-pricing/final-pricing.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { StoreModule } from '@ngrx/store';
import { closeoutReducer, initialCloseoutState, CloseoutEffects, PersistModule } from '@hcworkspace/persist';
import { EffectsModule } from '@ngrx/effects';
import { DxDataGridModule, DxButtonModule } from 'devextreme-angular';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { GeneralExpenseComponent } from './components/generalexpense/generalexpense.component';
 

export const closeoutRoutes: Route[] = [
  {path: '', component: CloseoutComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxButtonModule,
    PersistModule,
    StoreModule.forFeature('closeout', closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects]),
    NgxDatatableModule,
    NgSelectModule,
    FormsModule
  ],
  declarations: [
    CloseoutComponent,
    LaborComponent,
    CorrectionFactoringComponent,
    PerformanceFactoringComponent,
    LaborRatesComponent,
    IncidentalLaborComponent,
    IndirectLaborComponent,
    EquipmentComponent,
    SubContractorsComponent,
    FinalPricingComponent,
    GeneralExpenseComponent,

  ] 
})
export class CloseoutModule {

}
