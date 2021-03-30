/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, ErrorHandler, NgModule } from '@angular/core';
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
//import { TeklamepProductselectorShellModule } from 'libs/teklamep/productselector/shell/src';
import { ProductListComponent } from 'libs/teklamep/productselector/shell/src/lib/product-list/product-list.component';

import { StoreModule } from '@ngrx/store';
import {
  reducerProducts,
  reducerFilters,
  reducerTrimbleId,
  reducerErrors
} from '../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import { ProductSelectorEffects } from '../../../../productselector/shell/src/lib/+state/productselector-shell.effects';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';
import { EffectsModule } from '@ngrx/effects';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TeklamepSharedDataAccessMsdsModule } from '@hcworkspace/teklamep/shared/data-access-msds';
import { TeklamepSharedUserInfoModule } from '@hcworkspace/teklamep/shared/user-info';
import { TeklamepSharedUtilsPipesMarkTextModule } from '@hcworkspace/teklamep/shared/utils/pipes/mark-text';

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
    TeklamepSharedDevextremeImportsModule,
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('Products', reducerProducts),
    StoreModule.forFeature('TrimbleId', reducerTrimbleId),
    StoreModule.forFeature('Error', reducerErrors),
    EffectsModule.forRoot([ProductSelectorEffects]),
    EffectsModule.forFeature([ProductSelectorEffects]),
    TeklamepSharedStateModule,
    TeklamepSharedDataAccessMsdsModule,
    TeklamepSharedLoadingScreenModule,
    TeklamepSharedUserInfoModule,
    TeklamepSharedUtilsPipesMarkTextModule,
  ],
  declarations: [
    ContentBrowserShellComponent,
    DetailsComponent,
    SelectorComponent,
    NavbarComponent,
    GridSelectionListComponent,
    ProductListComponent
    
  ],
  providers: [ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [ContentBrowserShellComponent, RouterModule]
})
export class TeklamepContentBrowserShellModule {}
