
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CloseoutComponent } from './containers/closeout/closeout.component';
import { LaborComponent } from './components/labor/labor.component';
import { CorrectionFactoringComponent } from './components/labor/correction-factoring/correction-factoring.component';
import { PerformanceFactoringComponent } from './components/labor/performance-factoring/performance-factoring.component';
import { LaborRatesComponent } from './components/labor/labor-rates/labor-rates.component';
import { IncidentalLaborComponent } from './components/labor/incidental-labor/incidental-labor.component';
import { SubContractorsComponent } from './components/sub-contractors/sub-contractors.component';
import { FinalPricingComponent } from './components/final-pricing/final-pricing.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { StoreModule } from '@ngrx/store';
import { closeoutReducer, initialCloseoutState, CloseoutEffects, PersistModule } from '@hcworkspace/persist';
import { EffectsModule } from '@ngrx/effects';
import { DxDataGridModule, DxButtonModule, DxNumberBoxModule, DxPopupModule } from 'devextreme-angular';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { GetabComponent } from './components/getab/getab.component';
import { EquipmenttabComponent} from './components/equipmenttab/equipmenttab.component';
import { CrewrateComponent } from './components/crewrate/crewrate.component';
import { IndirectlaborComponent } from './components/indirectlabor/indirectlabor.component';
import { BlendedrateComponent } from './components/blendedrate/blendedrate.component'
import { TwoDigitDecimaNumberDirective } from './directives/two-digit-decimal-number.directive';
import { SwitchRateComponent } from './components/switch-rate/switch-rate.component'

export const closeoutRoutes: Route[] = [
  {path: '', component: CloseoutComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxButtonModule,
    DxNumberBoxModule,
    DxPopupModule,
    PersistModule,
    StoreModule.forFeature('closeout', closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects]),
    NgxDatatableModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule
  ],
  declarations: [
    CloseoutComponent,
    LaborComponent,
    CorrectionFactoringComponent,
    PerformanceFactoringComponent,
    LaborRatesComponent,
    IncidentalLaborComponent,
    SubContractorsComponent,
    FinalPricingComponent,
    EquipmenttabComponent,
    GetabComponent,
    CrewrateComponent,
    IndirectlaborComponent,
    BlendedrateComponent,
    TwoDigitDecimaNumberDirective,
    SwitchRateComponent

  ] 
})
export class CloseoutModule {

}
