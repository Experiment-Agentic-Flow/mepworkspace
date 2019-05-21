import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TwineCommonModule } from "./common/twine-common.module";

import { LibrariesComponent } from './containers/libraries.component';
import { CostLibrariesComponent } from './components/costlibraries/costlibraries.component';
import { CreateComponent } from './components/costlibraries/create/create.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { Route } from '@angular/router';
import { MatIconModule } from '@angular/material';
import { ChipComponent } from './components/costlibraries/chip/ChipComponent';
import { ChipWbsBoxComponent } from './components/costlibraries/chip-wbsbox/ChipWbsBoxComponent';
import { FormsModule } from '@angular/forms';
import { TextInputErrorComponent } from './components/costlibraries/common/TextInputErrorComponent';
import { TextInputComponent } from './components/costlibraries/common/TextInputComponent';
import { InputLabelComponent } from './components/costlibraries/common/InputLabelComponent';
import './components/extensions/ExtensionsModule';
import { ErrorMessagesComponent } from './components/costlibraries/common/ErrorMessagesComponent';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ItemsContainerComponent } from './components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from './components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
import { CosttypeTableComponent } from './components/costtypes/costtypes.component';
import { ViewCostLibrariesComponent } from './components/costlibraries/viewcostlibraries/viewcostlibraries.component';
import { CosttypeRowComponent } from './components/costtype-row/costtype-row.component';
import { ComboBoxComponent } from '../lib/common/ComboBoxComponent';
import { WbsRowComponent } from './components/costlibraries/wbs-row/wbs-row';
import { DragDropModule } from "@angular/cdk/drag-drop";
import { ScrollDispatchModule } from "@angular/cdk/scrolling";
import { ScrollingModule } from "@angular/cdk-experimental/scrolling";
import { ChipPanelComponent } from './components/costlibraries/chip-panel/chip-panel.component';

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'costs/create', component: CreateComponent, canActivate: [AuthguardService] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [AuthguardService]},
  { path: 'cost/costtypetable', component: CosttypeTableComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule, 
    MatIconModule, 
    TwineCommonModule,
    ScrollingModule,
    ScrollDispatchModule,
    DragDropModule,
  ],
  declarations: [
    LibrariesComponent,
    CostLibrariesComponent,
    CreateComponent,
    ChipComponent,
    ChipWbsBoxComponent,
    TextInputComponent,
    InputLabelComponent,
    TextInputErrorComponent,
    ErrorMessagesComponent,
    CostLibraryComponent,
    ItemsContainerComponent,
    ItemRowContainerComponent,
    ViewCostLibrariesComponent,
    SystemlevelTablesComponent,
    CosttypeTableComponent,
    CosttypeRowComponent,
    ComboBoxComponent,
    WbsRowComponent,
    ChipPanelComponent
  ],
  providers: [CreateComponent]
})

export class TwineLibrariesModule {
  constructor() {}
}
