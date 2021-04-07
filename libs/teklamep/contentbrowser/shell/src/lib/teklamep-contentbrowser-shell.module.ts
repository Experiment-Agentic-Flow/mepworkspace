/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ErrorHandler, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentBrowserShellComponent } from './content-browser-shell/content-browser-shell.component';
import { RouterModule, Routes } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { DetailsComponent } from './details/details.component';
import { SelectorComponent } from './selector/selector.component';
import { NavbarComponent } from './navbar/navbar.component';
import { GridSelectionListComponent } from './grid-selection-list/grid-selection-list.component';
import { ContentDataService } from 'libs/teklamep/contentbrowser/util/src/lib/content-data.service';

import { TeklamepProductselectorShellModule } from 'libs/teklamep/productselector/shell/src';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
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
    TeklamepProductselectorShellModule,
  ],
  declarations: [
    ContentBrowserShellComponent,
    DetailsComponent,
    SelectorComponent,
    NavbarComponent,
    GridSelectionListComponent,
  ],
  exports: [ContentBrowserShellComponent, RouterModule],
  providers: [ContentDataService, ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
})
export class TeklamepContentBrowserShellModule {}
