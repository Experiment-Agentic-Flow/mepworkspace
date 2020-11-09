import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HangersMainDialogComponent } from 'libs/hangers/data-access/src/lib/components/hangers-main-dialog/hangers-main-dialog.component';
import { HangersPrepareResolver } from 'libs/hangers/data-access/src/lib/prepare/hangers-prepare.resolver';
import { HangersProgressResolver } from 'libs/hangers/data-access/src/lib/progress/hangers-progress.resolver';

export const routes: Routes = [
  { path: '', redirectTo: 'settings', pathMatch: 'full' },
  { path: 'settings', component: HangersMainDialogComponent },
  { path: 'prepare', component: HangersMainDialogComponent, resolve: {configurator: HangersPrepareResolver} },
  { path: 'progress', component: HangersMainDialogComponent, resolve: {configurator: HangersProgressResolver} },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
