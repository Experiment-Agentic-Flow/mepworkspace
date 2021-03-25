/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentBrowserShellComponent } from './content-browser-shell/content-browser-shell.component';
import { RouterModule, Routes } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { DetailsComponent } from './details/details.component';
import { SelectorComponent } from './selector/selector.component';
import { NavbarComponent } from './navbar/navbar.component';
import { GridSelectionListComponent } from './grid-selection-list/grid-selection-list.component';

const routes: Routes = [
  { path: '', redirectTo: '/selector', pathMatch: 'full' },
  { path: 'selector', component: SelectorComponent },
  { path: 'details', component: DetailsComponent },
  { path: '**', redirectTo: '/selector' },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forRoot(routes),
    TranslocoModule,
    TeklamepSharedButtonModule,
    TeklamepSharedLoadingScreenModule,
    TeklamepSharedDevextremeImportsModule
  ],
  declarations: [
    ContentBrowserShellComponent,
    DetailsComponent,
    SelectorComponent,
    NavbarComponent,
    GridSelectionListComponent
    
  ],
  exports: [ContentBrowserShellComponent, RouterModule],
})
export class TeklamepContentBrowserShellModule {}
