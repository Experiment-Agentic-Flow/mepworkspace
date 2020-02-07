import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TwineCommonModule } from './common/twine-common.module';

import './components/extensions/ExtensionsModule';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ChipComponent } from './components/costlibraries/chip/ChipComponent';
import { ChipPanelComponent } from './components/costlibraries/chip-panel/chip-panel.component';
import { ChipWbsBoxComponent } from './components/costlibraries/chip-wbsbox/ChipWbsBoxComponent';
import { CostLibrariesComponent } from './components/costlibraries/costlibraries.component';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { CostLibrarySettingsComponent } from './components/costlibraries/cost-library-settings/cost-library-settings.component';
import { CostTypeRowComponent } from './components/cost-types/cost-type-row/cost-type-row.component';
import { CostTypeTableComponent } from './containers/cost-type/cost-type.component';
import { CostTypeSettingsComponent } from './components/cost-types/cost-type-settings/cost-type-settings.component';
import { CreateComponent } from './components/costlibraries/create/create.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { ItemFormCostRowComponent } from './components/costlibraries/item-form-cost-row/item-form-cost-row.component';
import { ItemFormGrandRowComponent } from './components/costlibraries/item-form-grand-row/item-form-grand-row.component';
import { ItemFormItemRowComponent } from './components/costlibraries/item-form-item-row/item-form-item-row.component';
import { ItemRowContainerComponent } from './components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { ItemsContainerComponent } from './components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { LibrariesComponent } from './containers/libraries.component';
import { MatIconModule } from '@angular/material/icon';
import { Route } from '@angular/router';
import { ScrollDispatchModule } from '@angular/cdk/scrolling';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
import { ViewCostLibrariesComponent } from './components/costlibraries/viewcostlibraries/viewcostlibraries.component';
import { WbsCreateComponent } from './components/costlibraries/wbs-create/wbs-create.component';
import { WbsRowComponent } from './components/costlibraries/wbs-row/wbs-row';
import { WbsComponent } from './containers/wbs/wbs.component';
import { WbsItemsContainerComponent } from './components/wbses/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from './components/wbses/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from './components/wbses/wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from './components/wbses/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { UnitComponent } from './containers/units/unit.component';
import { UnitRowContainerComponent } from './components/units/unit-row-container/unit-row-container.component';
import { UnitRowExpandedComponent } from './components/units/unit-row-expanded/unit-row-expanded.component';

import { NonDeletedPipe } from 'apps/twineui/src/app/viewModel/unit';
import { NonCostTypesDeletedPipe } from './components/cost-types/cost-type-row/editing-cost-type-row';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ModalUrlService } from './utils/modal-url-service';

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'cost', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'costs/create', component: CreateComponent, canActivate: [AuthguardService] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [AuthguardService] },
  { path: 'cost/costtypetable', component: CostTypeTableComponent, canActivate: [AuthguardService] },
  { path: 'wbs/create', component: WbsCreateComponent, canActivate: [AuthguardService] },
  { path: 'wbs/:wbsId', component: WbsComponent, canActivate: [AuthguardService] },
  { path: 'wbsType', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'units', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'units/unitstable', component: UnitComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    TwineCommonModule,
    ScrollDispatchModule,
    DragDropModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    ChipComponent,
    ChipPanelComponent,
    ChipWbsBoxComponent,
    CostLibrariesComponent,
    CostLibraryComponent,
    CostLibrarySettingsComponent,
    CostTypeRowComponent,
    CostTypeTableComponent,
    CostTypeSettingsComponent,
    CreateComponent,
    ItemFormCostRowComponent,
    ItemFormGrandRowComponent,
    ItemFormItemRowComponent,
    ItemRowContainerComponent,
    ItemsContainerComponent,
    LibrariesComponent,
    SystemlevelTablesComponent,
    ViewCostLibrariesComponent,
    WbsCreateComponent,
    WbsRowComponent,
    WbsComponent,
    WbsItemsContainerComponent,
    WbsItemRowComponent,
    WbsSettingsComponent,
    WbsSettingsLevelComponent,
    UnitComponent,
    UnitRowContainerComponent,
    UnitRowExpandedComponent,
    NonDeletedPipe,
    NonCostTypesDeletedPipe
  ],
  providers: [CreateComponent]
})
export class TwineLibrariesModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["libraries/costs/create", "libraries/wbs/create"]);
  }
}
