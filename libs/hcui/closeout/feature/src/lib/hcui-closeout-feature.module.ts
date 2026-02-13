import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRouteSnapshot, RouterModule } from '@angular/router';
import { SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { canActivateWithFeatureFlag, SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { BidBreakdownsComponent } from '@hcworkspace/hcui/closeout/feature';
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
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { BlendedrateComponent } from './components/blendedrate/blendedrate.component';
import { BreakWorkBreakdownStructureComponent } from './components/break-work-breakdown-structure/break-work-breakdown-structure.component';
import { BreakdrawingComponent } from './components/breakdrawing/breakdrawing.component';
import { BreakglobalComponent } from './components/breakglobal/breakglobal.component';
import { BreakmasterComponent } from './components/breakmaster/breakmaster.component';
import { BreakpanelComponent } from './components/breakpanel/breakpanel.component';
import { BreakremoveComponent } from './components/breakremove/breakremove.component';
import { BreaksystemComponent } from './components/breaksystem/breaksystem.component';
import { CrewrateComponent } from './components/crewrate/crewrate.component';
import { DirectlaborComponent } from './components/directlabor/directlabor.component';
import { EquipmenttabComponent } from './components/equipmenttab/equipmenttab.component';
import { EstimateCloseoutFinalPricingComponent } from './components/estimate-closeout/estimate-closeout-final-pricing/estimate-closeout-final-pricing.component';
import { EstimateCloseoutGeneralExpensesComponent } from './components/estimate-closeout/estimate-closeout-general-expenses/estimate-closeout-general-expenses.component';
import { EstimateCloseoutLaborComponent } from './components/estimate-closeout/estimate-closeout-labor/estimate-closeout-labor.component';
import { EstimateCloseoutRentalEquipmentComponent } from './components/estimate-closeout/estimate-closeout-rental-equipment/estimate-closeout-rental-equipment.component';
import { EstimateCloseoutSubContractorsComponent } from './components/estimate-closeout/estimate-closeout-sub-contractors/estimate-closeout-sub-contractors.component';
import { EstimateCloseoutCostAllocationComponent } from './components/estimate-closeout/estimate-closeout-cost-allocation/estimate-closeout-cost-allocation.component';
import { FinalgeneralexpenseComponent } from './components/finalgeneralexpense/finalgeneralexpense.component';
import { FinallaborComponent } from './components/finallabor/finallabor.component';
import { FinallaborcalculatorComponent } from './components/finallaborcalculator/finallaborcalculator.component';
import { FinallabordetailComponent } from './components/finallabordetail/finallabordetail.component';
import { FinalmasterComponent } from './components/finalmaster/finalmaster.component';
import { FinalmaterialComponent } from './components/finalmaterial/finalmaterial.component';
import { FinalmaterialcalculatorComponent } from './components/finalmaterialcalculator/finalmaterialcalculator.component';
import { FinalmaterialdetailComponent } from './components/finalmaterialdetail/finalmaterialdetail.component';
import { FinalrentalequipmentComponent } from './components/finalrentalequipment/finalrentalequipment.component';
import { FinalsubcontractorComponent } from './components/finalsubcontractor/finalsubcontractor.component';
import { GetabComponent } from './components/getab/getab.component';
import { IndirectlaborComponent } from './components/indirectlabor/indirectlabor.component';
import { LaborComponent } from './components/labor/labor.component';
import { SubaddgroupComponent } from './components/subaddgroup/subaddgroup.component';
import { SubaddquoteComponent } from './components/subaddquote/subaddquote.component';
import { SubgroupComponent } from './components/subgroup/subgroup.component';
import { SubgroupfooterComponent } from './components/subgroupfooter/subgroupfooter.component';
import { SubgrouplistComponent } from './components/subgrouplist/subgrouplist.component';
import { SubquoteComponent } from './components/subquote/subquote.component';
import { SubquotelistComponent } from './components/subquotelist/subquotelist.component';
import { SwitchRateComponent } from './components/switch-rate/switch-rate.component';
import { WorkBreakdownCategoryColorDirective } from './components/break-work-breakdown-structure/work-breakdown-category-color.directive';
import { EstimateCloseoutComponent } from './containers/estimate-closeout/estimate-closeout.component';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';
import { featureScopeFactory } from './transloco.scope';
import { CloseoutBreadcrumbResolver } from './services/closeout-breadcrumb.resolver';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateCloseoutQuotesComponent } from './components/estimate-closeout/estimate-closeout-quotes/estimate-closeout-quotes.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepNoDataPlaceholderComponent } from '@hcworkspace/shared/user-interface/mep-no-data-placeholder';
import { EquipmentResolverService } from './services/equipment-resolver.service';
import { SubContractorsResolverService } from './services/sub-contractors-resolver.service';
import { GeneralExpensesResolverService } from './services/general-expenses-resolver.service';
import { LaborResolverService } from './services/labor-resolver.service';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { FinalquotesComponent } from './components/finalquotes/finalquotes.component';
import { HeaderButtonsComponent } from './components/header-buttons/header-buttons.component';
import { CostAllocationResolverService } from './services/cost-allocation-resolver.service';

export const estimateCloseoutRoutes = (menuType) => [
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
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuLabor', 'menuCloseout'],
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          LaborResolverService,
        },
        // Resolvers will always run when a route is activated or deactivated.
        // Need here to call CloseoutBreadcrumbResolver for the Labor subsections (Direct Labor, Indirect Labor)
        runGuardsAndResolvers: (_curr: ActivatedRouteSnapshot, _future: ActivatedRouteSnapshot) => {
          return true;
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
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'rentalEquipment',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuRentalEquipment', 'menuCloseout'],
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          EquipmentResolverService,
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
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'generalExpenses',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuGeneralExpenses', 'menuCloseout'],
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          GeneralExpensesResolverService,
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
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'subContractors',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuSubContractors', 'menuCloseout'],
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          SubContractorsResolverService,
        },
      },
      {
        path: 'quotes',
        canActivate: [canActivateWithFeatureFlag],
        children: [
          {
            path: '',
            component: EstimateCloseoutQuotesComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'quotes',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuQuotes', 'menuCloseout'],
          featureFlagGuard: {
            name: 'DEV_TruEst_Quotes',
            redirectTo: '',
            useDefaultRedirect: false,
          },
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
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
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'finalPricing',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuFinalPricing', 'menuCloseout'],
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          LaborResolverService,
        },
      },

      {
        path: 'cost-allocation',
        canActivate: [canActivateWithFeatureFlag],
        children: [
          {
            path: '',
            component: EstimateCloseoutCostAllocationComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'costAllocation',
          estimatesGuard: { redirectTo: '' },
          menuType: menuType.estimates,
          menuItemIds: ['menuCostAllocation', 'menuCloseout'],
          featureFlagGuard: {
            name: 'TruEst_CostAllocation',
            redirectTo: '',
            useDefaultRedirect: false,
          },
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
          CostAllocationResolverService,
        },
      },

       {
        path: 'bid-breakdowns',
         children: [
          {
            path: '',
            component: BidBreakdownsComponent,
          },
        ],
        canActivate: [
          canActivateWithFeatureFlag,
        ],
        data: {
          breadcrumb: {
            label: (_breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'bidBreakdowns',
          breadcrumbScopeName: 'leftNavigation',
          estimatesGuard: { redirectTo:'' },
          menuType: menuType.estimates,
          menuItemIds: ['menuBidBreakdown', 'menuCloseout'],
          featureFlagGuard: {
            name: 'TruEst_BidBreakdown',
            redirectTo: '',
            useDefaultRedirect: false,
          },
        },
        resolve: {
          breadcrumbData: CloseoutBreadcrumbResolver,
        },
      },
    ],
  },
];

@NgModule({
  imports: [
    SharedLegacyUtilsCommonModule,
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
    TranslocoLocaleModule,
    HcuiSharedLegacyUiModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceAutoSelectModule,
    SharedUserInterfaceMepGridModule,
    MepNoDataPlaceholderComponent,
    SharedContactsFeatureModule,
    HeaderButtonsComponent,
  ],
  declarations: [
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
    FinalquotesComponent,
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
    EstimateCloseoutQuotesComponent,
    EstimateCloseoutSubContractorsComponent,
    EstimateCloseoutFinalPricingComponent,
    WorkBreakdownCategoryColorDirective,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiCloseoutFeatureModule {}
