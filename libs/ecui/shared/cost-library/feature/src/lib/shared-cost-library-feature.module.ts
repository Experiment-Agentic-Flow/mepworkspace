import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { CreateCostlibraryComponent } from './components/cost-libraries/createcostlibrary/createcostlibrary.component';
import { CostLibrariesComponent } from './components/cost-libraries/libraries/costlibraries.component';
import { ViewCostLibrariesComponent } from './components/cost-libraries/viewcostlibraries/viewcostlibraries.component';
import { ItemRowContainerComponent } from './components/items/ItemRowContainer/ItemRowContainerComponent';
import { ItemsContainerComponent } from './components/items/ItemsContainer/items-container.component';
import { CostLibrarySettingsComponent } from './components/cost-libraries/cost-library-settings/cost-library-settings.component';
import { EditAssembliesContainerComponent } from './components/assemblies/edit-assemblies-container/edit-assemblies-container.component';
import { EditAssembliesHeaderComponent } from './components/assemblies/edit-assemblies-header/edit-assemblies-header.component';
import { EditAssemblyMemberComponent } from './components/assemblies/edit-member/edit-member.component';
import { EditVariableComponent } from './components/assemblies/edit-variable/edit-variable.component';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
import { LibrariesComponent } from './containers/libraries/libraries.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ModalUrlService, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { SharedWorkBreakdownStructuresFeatureModule } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { HttpClientModule } from '@angular/common/http';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { AssembliesFormulaCalculatorComponent } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/feature';
import { EditFormulaDefinitionComponent } from './components/assemblies/edit-formula-definition/edit-formula-definition.component';
import { ItemLookupTableComponent } from './components/assemblies/item-lookup-table/item-lookup-table.component';

const authGuards: any[] = [canActivateWithValidAuthentication];

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'cost', component: LibrariesComponent, canActivate: [...authGuards] },
  {
    path: 'costs/create',
    component: CreateCostlibraryComponent,
    canActivate: [...authGuards],
    data: {
      isSidebarShown: false,
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
    },
  },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [...authGuards] },
  { path: 'wbsType', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'units', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'formulas', component: LibrariesComponent, canActivate: [...authGuards] },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ScrollingModule,
    DragDropModule,
    TranslocoModule,
    UiCommonModule,
    UtilsCommonModule,
    HttpClientModule,
    SharedWorkBreakdownStructuresFeatureModule,
    TranslocoLocaleModule,
    AssembliesFormulaCalculatorComponent,
    TwineSharedComponentsModule,
    SharedLabEqDbFeatureModule,
    ItemLookupTableComponent,
    EditAssembliesHeaderComponent,
    EditAssembliesContainerComponent,
    EditAssemblyMemberComponent,
    EditVariableComponent,
    EditFormulaDefinitionComponent,
  ],
  declarations: [
    CostLibraryComponent,
    CreateCostlibraryComponent,
    LibrariesComponent,
    CostLibrariesComponent,
    ViewCostLibrariesComponent,
    ItemRowContainerComponent,
    ItemsContainerComponent,
    CostLibrarySettingsComponent,
    SystemlevelTablesComponent,
    AssembliesContainerComponent,
  ],
  providers: [CreateCostlibraryComponent],
  exports: [EditVariableComponent, EditFormulaDefinitionComponent],
})
export class SharedCostLibraryFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(['libraries/costs/create']);
  }
}
