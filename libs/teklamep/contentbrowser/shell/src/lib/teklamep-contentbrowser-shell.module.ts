/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ErrorHandler, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentBrowserShellComponent } from './content-browser-shell/content-browser-shell.component';
import { RouterModule, Routes } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { DetailsComponent } from './details/details.component';
import { SelectorComponent } from './selector/selector.component';
import { GridSelectionListComponent } from './grid-selection-list/grid-selection-list.component';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { EffectsModule } from '@ngrx/effects';
import { ContentBrowserEffects } from './+state/content-browser.effects';
import { StoreModule } from '@ngrx/store';
import { reducerEntity, reducerTreeView } from './+state/content-browser.reducer';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';

import { TeklamepSharedEntityDetailsModule } from '@hcworkspace/teklamep/shared/entity-details';
import { TeklamepSharedEntityListModule } from '@hcworkspace/teklamep/shared/entity-list';
import { ErrorHandlerService, TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { NavbarSelectorComponent } from './navbar-selector/navbar-selector.component';
import { NavbarDetailsComponent } from './navbar-details/navbar-details.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';
import { TeklamepSharedFiltersModule } from '@hcworkspace/teklamep/shared/filters';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TeklamepSharedGainsightModule } from '@hcworkspace/teklamep/shared/gainsight';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { TeklamepSharedCacheDbModule } from '@hcworkspace/teklamep/shared/cache-db';

const routes: Routes = [
  { path: '', redirectTo: '/selector', pathMatch: 'full' },
  { path: 'selector', component: SelectorComponent },
  { path: 'details', component: DetailsComponent },
  { path: '**', redirectTo: '/selector' },
];

@NgModule({
  imports: [
    TeklamepSharedLoadingScreenModule,
    DxButtonModule,
    CommonModule,
    RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' }),
    TranslocoModule,
    TeklamepSharedButtonsModule,
    TeklamepSharedEntityDetailsModule,
    TeklamepSharedErrorModule,
    SharedContentSearchUiModule,
    StoreModule.forFeature('TreeView', reducerTreeView),
    StoreModule.forFeature('Entity', reducerEntity),
    EffectsModule.forFeature([ContentBrowserEffects]),
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    TeklamepSharedEntityListModule,
    TeklamepSharedStateModule,
    TeklamepSharedFiltersModule,
    TeklamepSharedGainsightModule,
    TeklamepSharedDataSharingModule,
    TeklamepSharedCacheDbModule,
  ],
  declarations: [
    ContentBrowserShellComponent,
    DetailsComponent,
    SelectorComponent,
    NavbarDetailsComponent,
    NavbarSelectorComponent,
    GridSelectionListComponent,
  ],
  exports: [ContentBrowserShellComponent, RouterModule],
  providers: [ContentDataService, ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
})
export class TeklamepContentBrowserShellModule {}
