import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TwineCommonModule } from "./common/twine-common.module";

import { LibrariesComponent } from './containers/libraries.component';
import { CostlibrariesComponent } from './components/costlibraries/costlibraries.component';
import { CreateComponent } from './components/costlibraries/create/create.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { Route } from '@angular/router';
import { MatIconModule } from '@angular/material';
import { ChipComponent } from './components/costlibraries/chip/ChipComponent';
import { ChipWbsBoxComponent } from './components/costlibraries/chip-wbsbox/ChipWbsBoxComponent';
import { FormsModule } from '@angular/forms';
import './components/extensions/ExtensionsModule';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ItemsContainerComponent } from './components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from './components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { ViewcostlibrariesComponent } from './viewcostlibraries/viewcostlibraries.component';
import { ItemsContainer2Component } from './components/costlibraries/items-container/items-container2.component';
import { ItemRowContainer2Component } from './components/costlibraries/item-row-container/item-row-container2.component';
import { ItemFormItemRowComponent } from './components/costlibraries/item-form-item-row/item-form-item-row.component';
import { ItemFormCostRowComponent } from './components/costlibraries/item-form-cost-row/item-form-cost-row.component';

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [AuthguardService] },
  { path: 'costs/create', component: CreateComponent, canActivate: [AuthguardService] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule, TwineCommonModule],
  declarations: [
    LibrariesComponent,
    CostlibrariesComponent,
    CreateComponent,
    ChipComponent,
    ChipWbsBoxComponent,
    CostLibraryComponent,
    ItemsContainerComponent,
    ItemRowContainerComponent,
    ViewcostlibrariesComponent,
    ItemsContainer2Component,    
    ItemRowContainer2Component,    
    ItemFormItemRowComponent,    
    ItemFormCostRowComponent 
  ],
  providers: [CreateComponent]
})

export class TwineLibrariesModule {
  constructor() {}
}
