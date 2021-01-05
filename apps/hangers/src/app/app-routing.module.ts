/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HangersShellComponent } from '@hcworkspace/hangers/data-access';
import { HangersPrepareResolver } from '@hcworkspace/hangers/data-access';
import { HangersProgressResolver } from '@hcworkspace/hangers/data-access';

export const routes: Routes = [
  { path: '', redirectTo: 'settings', pathMatch: 'full' },
  { path: 'settings', component: HangersShellComponent },
  { path: 'prepare', component: HangersShellComponent, resolve: { configurator: HangersPrepareResolver } },
  { path: 'progress', component: HangersShellComponent, resolve: { configurator: HangersProgressResolver } }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
