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
import { PrimaryButtonComponent } from './components/costlibraries/buttons/PrimaryButtonComponent';
import { IconButtonComponent } from './components/costlibraries/buttons/IconButtonComponent';
import { FormsModule } from '@angular/forms';
import { TextInputErrorComponent } from './components/costlibraries/common/TextInputErrorComponent';
import { TextInputComponent } from './components/costlibraries/common/TextInputComponent';
import { InputLabelComponent } from './components/costlibraries/common/InputLabelComponent';
import './components/extensions/ExtensionsModule';
import { ErrorMessagesComponent } from './components/costlibraries/common/ErrorMessagesComponent';
import { NewCostLibraryComponent } from './components/costlibraries/newcostlibrary/newcostlibrary.component';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ItemsContainerComponent } from './components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from './components/costlibraries/ItemRowContainer/ItemRowContainerComponent';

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
    PrimaryButtonComponent,
    IconButtonComponent,
    TextInputComponent,
    InputLabelComponent,
    TextInputErrorComponent,
    ErrorMessagesComponent,
    NewCostLibraryComponent,
    CostLibraryComponent,
    ItemsContainerComponent,
    ItemRowContainerComponent,
  ]
})

export class TwineLibrariesModule {
  constructor() {}
}
