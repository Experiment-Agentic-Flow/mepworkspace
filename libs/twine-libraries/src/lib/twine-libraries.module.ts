import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TwineCommonModule } from './common/twine-common.module';

import './components/extensions/ExtensionsModule';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { ChipComponent } from './components/costlibraries/chip/ChipComponent';
import { ChipPanelComponent } from './components/costlibraries/chip-panel/chip-panel.component';
import { ChipWbsBoxComponent } from './components/costlibraries/chip-wbsbox/ChipWbsBoxComponent';
import { CostLibrariesComponent } from './components/costlibraries/costlibraries.component';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { CostLibrarySettingsComponent } from './components/costlibraries/cost-library-settings/cost-library-settings.component';
import { CostTypeRowComponent } from './components/cost-types/cost-type-row/cost-type-row.component';
import { CostTypeTableComponent } from './containers/cost-type/cost-type.component';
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
import { WbsRowComponent } from './components/costlibraries/wbs-row/wbs-row';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ModalUrlService } from './utils/modal-url-service';
import { TwineFeatureGuard } from '../../../../apps/twineui/src/app/services/twine-feature.guard';
import { TeklaLicenseGuard, TeklaCustomerGuard } from '@hcworkspace/teklalicense';

const authGuards: any[] = [MepAuthGuard, TeklaLicenseGuard, TeklaCustomerGuard, TwineFeatureGuard];

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'cost', component: LibrariesComponent, canActivate:  [...authGuards] },
  { path: 'costs/create', component: CreateComponent, canActivate:  [...authGuards] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate:  [...authGuards] },
  { path: 'cost/costtypetable', component: CostTypeTableComponent, canActivate:  [...authGuards] },
  { path: 'wbsType', component: LibrariesComponent, canActivate:  [...authGuards] },
  { path: 'units', component: LibrariesComponent, canActivate:  [...authGuards] },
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
    CreateComponent,
    ItemFormCostRowComponent,
    ItemFormGrandRowComponent,
    ItemFormItemRowComponent,
    ItemRowContainerComponent,
    ItemsContainerComponent,
    LibrariesComponent,
    SystemlevelTablesComponent,
    ViewCostLibrariesComponent,
    WbsRowComponent
  ],
  providers: [CreateComponent],
  exports:[ChipPanelComponent]
})
export class TwineLibrariesModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["libraries/costs/create"]);
  }
}
