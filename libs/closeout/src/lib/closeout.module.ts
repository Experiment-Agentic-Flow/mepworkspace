
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CloseoutComponent } from './containers/closeout/closeout.component';
import { LaborComponent } from './components/labor/labor.component';
import { CorrectionFactoringComponent } from './components/labor/correction-factoring/correction-factoring.component';
import { PerformanceFactoringComponent } from './components/labor/performance-factoring/performance-factoring.component';
import { LaborRatesComponent } from './components/labor/labor-rates/labor-rates.component';
import { IncidentalLaborComponent } from './components/labor/incidental-labor/incidental-labor.component';
import { FinalPricingComponent } from './components/final-pricing/final-pricing.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { StoreModule } from '@ngrx/store';
import { closeoutReducer, initialCloseoutState, CloseoutEffects, PersistModule } from '@hcworkspace/persist';
import { EffectsModule } from '@ngrx/effects';
import { DxDataGridModule, DxButtonModule, DxNumberBoxModule, DxPopupModule, DxListModule, DxTextBoxModule } from 'devextreme-angular';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { GetabComponent } from './components/getab/getab.component';
import { EquipmenttabComponent} from './components/equipmenttab/equipmenttab.component';
import { CrewrateComponent } from './components/crewrate/crewrate.component';
import { IndirectlaborComponent } from './components/indirectlabor/indirectlabor.component';
import { BlendedrateComponent } from './components/blendedrate/blendedrate.component'
import { TwoDigitDecimaNumberDirective } from './directives/two-digit-decimal-number.directive';
import { SwitchRateComponent } from './components/switch-rate/switch-rate.component';
import { SubgroupComponent } from './components/subgroup/subgroup.component';
import { SubquotelistComponent } from './components/subquotelist/subquotelist.component';
import { SubaddquoteComponent } from './components/subaddquote/subaddquote.component';
import { SubparentaddgroupComponent } from './components/subparentaddgroup/subparentaddgroup.component';
import { SubgroupfooterComponent } from './components/subgroupfooter/subgroupfooter.component'
import { SubgrouplistComponent } from './components/subgrouplist/subgrouplist.component';
import { SubquoteComponent } from './components/subquote/subquote.component';
import { ShareModule } from '@hcworkspace/share';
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
    DxListModule,
    DxTextBoxModule,
    PersistModule,
    StoreModule.forFeature('closeout', closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects]),
    NgxDatatableModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    ShareModule
  ],
  declarations: [
    CloseoutComponent,
    LaborComponent,
    CorrectionFactoringComponent,
    PerformanceFactoringComponent,
    LaborRatesComponent,
    IncidentalLaborComponent,
    FinalPricingComponent,
    EquipmenttabComponent,
    GetabComponent,
    CrewrateComponent,
    IndirectlaborComponent,
    BlendedrateComponent,
    TwoDigitDecimaNumberDirective,
    SwitchRateComponent,
    SubgrouplistComponent,
    SubgroupComponent,
    SubquotelistComponent,
    SubaddquoteComponent,
    SubparentaddgroupComponent,
    SubgroupfooterComponent,
    SubquoteComponent

  ] 
})
export class CloseoutModule {

}
