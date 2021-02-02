/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';

export const routes: Routes = [
  { 
    path: '',
    component: PurchaseOrdersComponent,
    // children: [
    // ],
    // canActivate: [Guard]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
