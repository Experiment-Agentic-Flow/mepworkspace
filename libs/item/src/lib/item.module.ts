
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ItemComponent } from './containers/item/item.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { SeedsystemsComponent } from './components/seedsystems/seedsystems.component';
import { MaterialModule } from '@hcworkspace/material';
import { NextgenContentBrowserComponent } from './components/nextgen-content-browser/nextgen-content-browser.component';
import { ItemsCatalogComponent } from './components/items-catalog/items-catalog.component';
import { FittingDetailComponent } from './components/fitting-detail/fitting-detail.component';
import { PicklistCatalogComponent } from './components/picklist-catalog/picklist-catalog.component';
import { FittingComponent } from './components/fitting/fitting.component';
import { SeedsystemfocusComponent } from './components/seedsystemfocus/seedsystemfocus.component';

export const itemRoutes: Route[] = [
  { path: '', component: ItemComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [CommonModule,
    RouterModule,
    DevExtremeModule,
    NgSelectModule, FormsModule, MaterialModule
  ],
  declarations: [ItemComponent, NextgenContentBrowserComponent, SeedsystemsComponent, ItemsCatalogComponent, FittingDetailComponent, PicklistCatalogComponent, FittingComponent, SeedsystemfocusComponent]
})

export class ItemModule { }
