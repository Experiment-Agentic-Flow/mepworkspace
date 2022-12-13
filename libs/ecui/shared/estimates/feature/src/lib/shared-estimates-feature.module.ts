//import { Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { RowHeight, TwineSpreadsheetModule } from '@hcworkspace/ecui/ui-common';

import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimateComponent } from './components/estimate/estimate.component';
import { CreateEstimateComponent } from './components/create/create-estimate.component';
import {
  TranslocoModule,
  TRANSLOCO_MISSING_HANDLER,
  TranslocoMissingHandler,
  TranslocoConfig,
} from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
//import { environment } from 'apps/ecui/src/environments/environment';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
//import { EstimateCanDeactivateGuard } from './components/estimate/services/estimate-can-deactivate-guard';
import { SharedWorkBreakdownStructuresFeatureModule } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/shared-work-breakdown-structures-feature.module';
import { ImportEstimateComponent } from './components/import-estimate/import-estimate.component';
import { DuplicateEstimateComponent } from './components/duplicate-estimate/duplicate-estimate.component';
import { UtilsCommonModule, UserAppDataResolverService, ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from 'libs/ecui/ui-common/src/lib/ui-common.module';
import { SharedApplicationShellFeatureModule } from '@hcworkspace/shared/application/shell/feature';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { EstimateInfoComponent } from './components/estimate/estimate-info/estimate-info.component';
import { EstimateWbsComponent } from './components/estimate/estimate-wbs/estimate-wbs/estimate-wbs.component';
import { CostLibraryWithCostCenterResolverService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ManageTotalsPageItemComponent } from './components/estimate/manage-totalspageitem/manage-totalspageitem.component';
import { EditSubtotalComponent } from './components/estimate/manage-totalspageitem/edit-subtotal/edit-subtotal.component';
import { EditMarkupComponent } from './components/estimate/manage-totalspageitem/edit-markup/edit-markup.component';
import { EditSpacerComponent } from './components/estimate/manage-totalspageitem/edit-spacer/edit-spacer.component';
// DEV TODO: Uncomment when needed
//import { AutoCompareComponent } from './components/auto-compare/auto-compare.component';
import { ChooseBoxComponent } from './components/estimate/choose-box/choose-box.component';
//import { DefaultViewRecManager } from '../../../../../shared/views/DefaultViewRecManager';
import { Route } from '@angular/router';
//import { MepAuthGuard } from "@hcworkspace/ecui/mepauthenticate";
//import { CustomerGuard, LicenseGuard } from "@hcworkspace/ecui/meplicense";
//import { TwineFeatureGuard } from "@hcworkspace/ecui/twine-persist";
import { SystemWbsesResolverService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateCanDeactivateGuard } from './components/estimate/services/estimate-can-deactivate-guard';
import { ItemExplorerComponent } from './components/item-explorer/item-explorer.component';
import { RepriceComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/reprice.component';
import { AlternateComponent } from './components/estimate/alternate/alternate.component';
import { ChangeTableComponent } from './components/estimate/alternate/change-table.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { ChooseCrewComponent } from 'libs/ecui/shared/labor-equip-databases/feature/src/lib/components/choose-crew/choose-crew.component';

const authGuards: any[] = [MepAuthenticateGuard];

export const estimatingRoutes: Route[] = [
  { path: '', component: EstimatesComponent, canActivate: [...authGuards] },
  { path: 'create', component: CreateEstimateComponent, canActivate: [...authGuards] },
  //{ path: 'auto-compare', component: AutoCompareComponent, canActivate: [...authGuards] },
  {
    path: ':estimateId',
    component: EstimateComponent,
    canActivate: [...authGuards],
    canDeactivate: [EstimateCanDeactivateGuard],
    resolve: {
      costLibrariesWithCostCenters: CostLibraryWithCostCenterResolverService,
      userAppData: UserAppDataResolverService,
      systemWbses: SystemWbsesResolverService,
    },
  },
  {
    path: ':estimateId/wbs',
    component: EstimateComponent,
    canActivate: [...authGuards],
    canDeactivate: [EstimateCanDeactivateGuard],
    resolve: {
      costLibrariesWithCostCenters: CostLibraryWithCostCenterResolverService,
      userAppData: UserAppDataResolverService,
      systemWbses: SystemWbsesResolverService,
    },
  },
];

export class TwineTranslocoMissingHandler implements TranslocoMissingHandler {
  handle(key: string) {
    // if (environment.env === 'dev') {
    //     const startsWith = ["commands.tooltips.", "fieldDisplayNames.estimateItem.costItem_", "fieldDisplayNames.costType."];
    //     const okIfFails = startsWith.any(sw => key.startsWith(sw));

    //     if ( ! okIfFails)
    //         console.warn(`Shared-estimates: Missing translation for '${key}'`);
    // }

    return key;
  }
}

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    DragDropModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    TwineSpreadsheetModule,
    SharedWorkBreakdownStructuresFeatureModule,
    TwineSharedComponentsModule,
    SharedApplicationShellFeatureModule,
    EcuiSharedTakeoffCalculatorFeatureModule,
    SharedLabEqDbDataAccessModule,
    SharedLabEqDbFeatureModule
  ],
  declarations: [
    EstimatesComponent,
    EstimateComponent,
    CreateEstimateComponent,
    EstimateInfoComponent,
    EstimateWbsComponent,
    ImportEstimateComponent,
    DuplicateEstimateComponent,
    ChooseBoxComponent,
    ManageTotalsPageItemComponent,
    EditSubtotalComponent,
    EditMarkupComponent,
    EditSpacerComponent,
    //AutoCompareComponent,
    ItemExplorerComponent,
    RepriceComponent,
    AlternateComponent,
    ChangeTableComponent,
    ChooseCrewComponent
  ],
  // Commented out to fix errors of ng b Shared -c prod
  // SharedProjectsFeatureModule references estimatingRoutes directly, hence the latter doesn't need export
  // But AddEstimateItemComponent is also used by CL lib's EditMemberComponent, hence further refactoring is required (possibly move it to shared lib)
  //exports: [estimatingRoutes, AddEstimateItemComponent]
  providers: [{ provide: TRANSLOCO_MISSING_HANDLER, useClass: TwineTranslocoMissingHandler }],
})
export class SharedEstimatesFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(['estimates/create']);
  }
}
