import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CloseoutComponent } from './containers/closeout/closeout.component';
import { LaborComponent } from './components/labor/labor.component';
import { Route, RouterModule  } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { PersistModule } from '@hcworkspace/persist';
import { closeoutReducer, initialCloseoutState, CloseoutEffects, CLOSEOUT_FEATURE_KEY } from '@hcworkspace/hcui/closeout/data-access';
import { EffectsModule } from '@ngrx/effects';
import { DxDataGridModule, DxButtonModule, DxNumberBoxModule, DxPopupModule, DxListModule, DxTextBoxModule, DxFormModule, DxSelectBoxModule } from 'devextreme-angular';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { GetabComponent } from './components/getab/getab.component';
import { EquipmenttabComponent} from './components/equipmenttab/equipmenttab.component';
import { CrewrateComponent } from './components/crewrate/crewrate.component';
import { IndirectlaborComponent } from './components/indirectlabor/indirectlabor.component';
import { BlendedrateComponent } from './components/blendedrate/blendedrate.component'
import { SwitchRateComponent } from './components/switch-rate/switch-rate.component';
import { SubgroupComponent } from './components/subgroup/subgroup.component';
import { SubquotelistComponent } from './components/subquotelist/subquotelist.component';
import { SubaddquoteComponent } from './components/subaddquote/subaddquote.component';
import { SubaddgroupComponent } from './components/subaddgroup/subaddgroup.component';
import { SubgroupfooterComponent } from './components/subgroupfooter/subgroupfooter.component'
import { SubgrouplistComponent } from './components/subgrouplist/subgrouplist.component';
import { SubquoteComponent } from './components/subquote/subquote.component';
import { ShareModule } from '@hcworkspace/share';
import { FinalmaterialComponent } from './components/finalmaterial/finalmaterial.component';
import { FinalmaterialcalculatorComponent } from './components/finalmaterialcalculator/finalmaterialcalculator.component';
import { FinallaborComponent } from './components/finallabor/finallabor.component';
import { FinallaborcalculatorComponent } from './components/finallaborcalculator/finallaborcalculator.component';
import { FinalrentalequipmentComponent } from './components/finalrentalequipment/finalrentalequipment.component';
import { FinalgeneralexpenseComponent } from './components/finalgeneralexpense/finalgeneralexpense.component';
import { FinalsubcontractorComponent } from './components/finalsubcontractor/finalsubcontractor.component';
import { FinallabordetailComponent } from './components/finallabordetail/finallabordetail.component';
import { FinalmaterialdetailComponent } from './components/finalmaterialdetail/finalmaterialdetail.component';
import { FinalmasterComponent } from './components/finalmaster/finalmaster.component';
import { BreakmasterComponent } from './components/breakmaster/breakmaster.component';
import { BreakpanelComponent } from './components/breakpanel/breakpanel.component';
import { BreakglobalComponent } from './components/breakglobal/breakglobal.component';
import { BreakremoveComponent } from './components/breakremove/breakremove.component';
import { BreaksystemComponent } from './components/breaksystem/breaksystem.component';
import { BreakdrawingComponent } from './components/breakdrawing/breakdrawing.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DirectlaborComponent } from './components/directlabor/directlabor.component';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { SignedDecimalPipe } from './utils/signed-decimal.pipe';

export const closeoutRoutes: Route[] = [
  {path: '', component: CloseoutComponent, canActivate: [MepAuthGuard]}
];

@NgModule({
  imports: [
    UtilsCommonModule,
    CommonModule,
    DxDataGridModule,
    DxButtonModule,
    DxNumberBoxModule,
    DxPopupModule,
    DxListModule,
    DxTextBoxModule,
    DxSelectBoxModule,
    DxFormModule,
    PersistModule,
    StoreModule.forFeature(CLOSEOUT_FEATURE_KEY, closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects]),
    NgxDatatableModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    ShareModule,
    RouterModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EstimateModelsModule
  ],
  declarations: [
    CloseoutComponent,
    LaborComponent,
    EquipmenttabComponent,
    GetabComponent,
    CrewrateComponent,
    IndirectlaborComponent,
    BlendedrateComponent,
   // TwoDigitDecimaNumberDirective,
    SwitchRateComponent,
    SubgrouplistComponent,
    SubgroupComponent,
    SubquotelistComponent,
    SubaddquoteComponent,
    SubaddgroupComponent,
    SubgroupfooterComponent,
    SubquoteComponent,
    FinalmaterialComponent,
    FinalmaterialcalculatorComponent,
    FinallaborComponent,
    FinallaborcalculatorComponent,
    FinalrentalequipmentComponent,
    FinalgeneralexpenseComponent,
    FinalsubcontractorComponent,
    FinallabordetailComponent,
    FinalmaterialdetailComponent,
    FinalmasterComponent,
    BreakmasterComponent,
    BreakpanelComponent,
    BreakglobalComponent,
    BreakremoveComponent,
    BreaksystemComponent,
    BreakdrawingComponent,
    DirectlaborComponent,
    SignedDecimalPipe
  ]
})
export class CloseoutModule {

}
