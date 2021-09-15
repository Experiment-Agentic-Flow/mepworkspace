import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CloseoutComponent } from './containers/closeout/closeout.component';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import {
  DxButtonModule,
  DxDataGridModule,
  DxFormModule,
  DxListModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { Route, RouterModule } from '@angular/router';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EstimateModelsModule, MenuType } from '@hcworkspace/data-models/estimate-models';
import { LaborComponent } from './components/labor/labor.component';
import { EquipmenttabComponent } from './components/equipmenttab/equipmenttab.component';
import { GetabComponent } from './components/getab/getab.component';
import { CrewrateComponent } from './components/crewrate/crewrate.component';
import { IndirectlaborComponent } from './components/indirectlabor/indirectlabor.component';
import { BlendedrateComponent } from './components/blendedrate/blendedrate.component';
import { SwitchRateComponent } from './components/switch-rate/switch-rate.component';
import { SubgrouplistComponent } from './components/subgrouplist/subgrouplist.component';
import { SubgroupComponent } from './components/subgroup/subgroup.component';
import { SubquotelistComponent } from './components/subquotelist/subquotelist.component';
import { SubaddquoteComponent } from './components/subaddquote/subaddquote.component';
import { SubaddgroupComponent } from './components/subaddgroup/subaddgroup.component';
import { SubgroupfooterComponent } from './components/subgroupfooter/subgroupfooter.component';
import { SubquoteComponent } from './components/subquote/subquote.component';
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
import { DirectlaborComponent } from './components/directlabor/directlabor.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { BreakWorkBreakdownStructureComponent } from './components/break-work-breakdown-structure/break-work-breakdown-structure.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { EstimateCloseoutComponent } from './containers/estimate-closeout/estimate-closeout.component';
import { EstimateCloseoutLaborComponent } from './components/estimate-closeout/estimate-closeout-labor/estimate-closeout-labor.component';
import { EstimateCloseoutRentalEquipmentComponent } from './components/estimate-closeout/estimate-closeout-rental-equipment/estimate-closeout-rental-equipment.component';
import { EstimateCloseoutGeneralExpensesComponent } from './components/estimate-closeout/estimate-closeout-general-expenses/estimate-closeout-general-expenses.component';
import { EstimateCloseoutSubContractorsComponent } from './components/estimate-closeout/estimate-closeout-sub-contractors/estimate-closeout-sub-contractors.component';
import { EstimateCloseoutFinalPricingComponent } from './components/estimate-closeout/estimate-closeout-final-pricing/estimate-closeout-final-pricing.component';

export const closeoutRoutes: Route[] = [
  { path: '', component: CloseoutComponent, canActivate: [MepAuthenticateGuard] },
];

export const estimateCloseoutRoutes: Route[] = [
  {
    path: '',
    component: EstimateCloseoutComponent,
    children: [
      {
        path: 'labor',
        children: [
          {
            path: '',
            component: EstimateCloseoutLaborComponent,
          },
        ],
        data: {
          featureFlagGuard: { name: 'TruEst_NewApplicationNavigation', redirectTo: '', useDefaultRedirect: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: MenuType.Estimates,
        },
      },
      {
        path: 'rental-equipment',
        children: [
          {
            path: '',
            component: EstimateCloseoutRentalEquipmentComponent,
          },
        ],
        data: {
          featureFlagGuard: { name: 'TruEst_NewApplicationNavigation', redirectTo: '', useDefaultRedirect: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: MenuType.Estimates,
        },
      },
      {
        path: 'general-expenses',
        children: [
          {
            path: '',
            component: EstimateCloseoutGeneralExpensesComponent,
          },
        ],
        data: {
          featureFlagGuard: { name: 'TruEst_NewApplicationNavigation', redirectTo: '', useDefaultRedirect: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: MenuType.Estimates,
        },
      },
      {
        path: 'sub-contractors',
        children: [
          {
            path: '',
            component: EstimateCloseoutSubContractorsComponent,
          },
        ],
        data: {
          featureFlagGuard: { name: 'TruEst_NewApplicationNavigation', redirectTo: '', useDefaultRedirect: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: MenuType.Estimates,
        },
      },
      {
        path: 'final-pricing',
        children: [
          {
            path: '',
            component: EstimateCloseoutFinalPricingComponent,
          },
        ],
        data: {
          featureFlagGuard: { name: 'TruEst_NewApplicationNavigation', redirectTo: '', useDefaultRedirect: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: MenuType.Estimates,
        },
      },
    ],
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_NewApplicationNavigation' } },
  },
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
    DxTextBoxModule,
    DxFormModule,
    DxSelectBoxModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EstimateModelsModule,
    HcuiSharedUiModule,
    SharedUiModule,
  ],
  declarations: [
    CloseoutComponent,
    LaborComponent,
    EquipmenttabComponent,
    GetabComponent,
    CrewrateComponent,
    IndirectlaborComponent,
    BlendedrateComponent,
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
    SignedDecimalPipe,
    BreakWorkBreakdownStructureComponent,
    EstimateCloseoutComponent,
    EstimateCloseoutLaborComponent,
    EstimateCloseoutRentalEquipmentComponent,
    EstimateCloseoutGeneralExpensesComponent,
    EstimateCloseoutSubContractorsComponent,
    EstimateCloseoutFinalPricingComponent,
  ],
})
export class HcuiCloseoutFeatureModule {}
