//import { Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { TwineSpreadsheetModule } from '@hcworkspace/ecui/ui-common';

import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimateComponent } from './components/estimate/estimate.component';
import { CreateEstimateComponent } from './components/create/create-estimate.component';
import { TranslocoModule, TRANSLOCO_MISSING_HANDLER, TranslocoMissingHandler, TranslocoConfig } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
//import { environment } from 'apps/ecui/src/environments/environment';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
// import { MepAuthGuard } from '@hcworkspace/ecui/mepauthenticate';
// import { SystemWbsesResolverService } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
// import { TwineFeatureGuard } from '@hcworkspace/ecui/twine-persist';
//import { EstimateCanDeactivateGuard } from './components/estimate/services/estimate-can-deactivate-guard';
import { EstimateInfoComponent } from './components/estimate/estimate-info/estimate-info.component';
import { EstimateWbsComponent } from './components/estimate/estimate-wbs/estimate-wbs/estimate-wbs.component';
import { TwineuiWorkBreakdownStructuresFeatureModule } from 'libs/ecui/twineui/work-breakdown-structures/feature/src/lib/twineui-work-breakdown-structures-feature.module';
import { ImportEstimateComponent } from './components/import-estimate/import-estimate.component';
import { TakeoffCalculatorComponent } from './components/estimate/takeoff-calculator/takeoff-calculator.component';
import { UtilsCommonModule, UserAppDataResolverService, ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from 'libs/ecui/ui-common/src/lib/ui-common.module';
import { CostLibraryWithCostCenterResolverService } from '@hcworkspace/ecui/cost-library/data-access';
import { ManageTotalsPageItemComponent } from './components/estimate/manage-totalspageitem/manage-totalspageitem.component';
import { EditSubtotalComponent } from './components/estimate/manage-totalspageitem/edit-subtotal/edit-subtotal.component';
import { EditMarkupComponent } from './components/estimate/manage-totalspageitem/edit-markup/edit-markup.component';
import { EditSpacerComponent } from './components/estimate/manage-totalspageitem/edit-spacer/edit-spacer.component';
// DEV TODO: Uncomment when needed
//import { AutoCompareComponent } from './components/auto-compare/auto-compare.component';
import { ChooseBoxComponent } from './components/estimate/choose-box/choose-box.component';
//import { DefaultViewRecManager } from '../../../../../shared/views/DefaultViewRecManager';
import { Route } from "@angular/router";
//import { MepAuthGuard } from "@hcworkspace/ecui/mepauthenticate";
//import { CustomerGuard, LicenseGuard } from "@hcworkspace/ecui/meplicense";
//import { TwineFeatureGuard } from "@hcworkspace/ecui/twine-persist";
import { SystemWbsesResolverService } from "@hcworkspace/ecui/work-breakdown-structures/data-access";
import { EstimateCanDeactivateGuard } from './components/estimate/services/estimate-can-deactivate-guard';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { ItemExplorerComponent } from './components/item-explorer/item-explorer.component';
import { RepriceComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/reprice.component';
import { AlternateComponent } from './components/estimate/alternate/alternate.component';
import { ChangeTableComponent } from './components/estimate/alternate/change-table.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
//import { AccessGuard } from '@hcworkspace/shared/application-guard/data-access';

//const authGuards: any[] = [MepAuthGuard, LicenseGuard, CustomerGuard, TwineFeatureGuard];
const authGuards: any[] = [MepAuthenticateGuard];

export const estimatingRoutes: Route[] = [
    { path: '', component: EstimatesComponent, canActivate: [...authGuards] },
    { path: 'create', component: CreateEstimateComponent, canActivate: [...authGuards] },
    //{ path: 'auto-compare', component: AutoCompareComponent, canActivate: [...authGuards] },
    {
      path: ':estimateId', component: EstimateComponent, canActivate: [...authGuards], canDeactivate: [EstimateCanDeactivateGuard], resolve: {
      costLibrariesWithCostCenters: CostLibraryWithCostCenterResolverService,
      userAppData: UserAppDataResolverService,
      systemWbses: SystemWbsesResolverService
    }
    },
    {
      path: ':estimateId/wbs', component: EstimateComponent, canActivate: [...authGuards], canDeactivate: [EstimateCanDeactivateGuard], resolve: {
      costLibrariesWithCostCenters: CostLibraryWithCostCenterResolverService,
      userAppData: UserAppDataResolverService,
      systemWbses: SystemWbsesResolverService
    }
    }
];

export class TwineTranslocoMissingHandler implements TranslocoMissingHandler {
  handle(key: string) {
    // if (environment.env === 'dev') {
    //     const startsWith = ["commands.tooltips.", "fieldDisplayNames.estimateItem.costItem_", "fieldDisplayNames.costType."];
    //     const okIfFails = startsWith.any(sw => key.startsWith(sw));

    //     if ( ! okIfFails)
    //         console.warn(`twineui-estimates: Missing translation for '${key}'`);
    // }

    return key;
  }
}

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    DragDropModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    TwineSpreadsheetModule,
    TwineuiWorkBreakdownStructuresFeatureModule,
    TwineSharedComponentsModule
    ],
  declarations: [
    EstimatesComponent,
    EstimateComponent,
    CreateEstimateComponent,
    EstimateInfoComponent,
    EstimateWbsComponent,
    ImportEstimateComponent,
    ChooseBoxComponent,
    TakeoffCalculatorComponent,
    ManageTotalsPageItemComponent,
    EditSubtotalComponent,
    EditMarkupComponent,
    EditSpacerComponent,
    //AutoCompareComponent,
    ItemExplorerComponent,
    RepriceComponent,
    AlternateComponent,
    ChangeTableComponent
  ],
  // Commented out to fix errors of ng b twineui -c prod
  // TwineuiProjectsFeatureModule references estimatingRoutes directly, hence the latter doesn't need export
  // But AddEstimateItemComponent is also used by CL lib's EditMemberComponent, hence further refactoring is required (possibly move it to shared lib)
  //exports: [estimatingRoutes, AddEstimateItemComponent]
  providers: [ 
   {provide: TRANSLOCO_MISSING_HANDLER, useClass: TwineTranslocoMissingHandler} 
  ]
})
export class TwineuiEstimatesFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["estimates/create"]);
  }
}
