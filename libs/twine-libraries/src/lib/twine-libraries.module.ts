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
import { ScrollDispatchModule } from "@angular/cdk/scrolling";
//import { ScrollingModule } from "@angular/cdk-experimental/scrolling";
import { DragDropModule } from "@angular/cdk/drag-drop";
import './components/extensions/ExtensionsModule';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ItemsContainerComponent } from './components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from './components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { ViewCostLibrariesComponent } from './viewcostlibraries/viewcostlibraries.component';
import { ItemFormGrandRowComponent } from './components/costlibraries/item-form-grand-row/item-form-grand-row.component';
import { ItemFormItemRowComponent } from './components/costlibraries/item-form-item-row/item-form-item-row.component';
import { ItemFormCostRowComponent } from './components/costlibraries/item-form-cost-row/item-form-cost-row.component';
import { WbsRowComponent } from './components/costlibraries/wbs-row/wbs-row';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
import { CosttypeTableComponent } from './components/costtypes/costtypes.component';
import { ViewcostlibrariesComponent } from './components/costlibraries/viewcostlibraries/viewcostlibraries.component';
import { CosttypeRowComponent } from './components/costtype-row/costtype-row.component';
import { ComboBoxComponent } from '../lib/common/ComboBoxComponent';
import { WbsRowComponent } from './components/costlibraries/wbs-row/wbs-row';
import { DragDropModule } from "@angular/cdk/drag-drop";
import { ScrollDispatchModule } from "@angular/cdk/scrolling";
import { ScrollingModule } from "@angular/cdk-experimental/scrolling";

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
    //ScrollingModule,
    ScrollDispatchModule,
    DragDropModule,
  ],
  declarations: [
    LibrariesComponent,
    CostLibrariesComponent,
    CreateComponent,
    ChipComponent,
    ChipWbsBoxComponent,
    CostLibraryComponent,
    ItemsContainerComponent,
    ItemRowContainerComponent,
    WbsRowComponent,
    ViewCostLibrariesComponent,
    ItemFormItemRowComponent,    
    ItemFormGrandRowComponent,    
    ItemFormCostRowComponent 
    ViewcostlibrariesComponent,
    SystemlevelTablesComponent,
    CosttypeTableComponent,
    CosttypeRowComponent,
    ComboBoxComponent,
    WbsRowComponent
  ],
  providers: [CreateComponent]
})

export class TwineLibrariesModule {
  constructor() {}
}
