import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CreateCostlibraryComponent } from './components/cost-libraries/createcostlibrary/createcostlibrary.component';
import { CostLibrariesComponent } from '../lib/components/cost-libraries/libraries/costlibraries.component';
import { ViewCostLibrariesComponent } from '../lib/components/cost-libraries/viewcostlibraries/viewcostlibraries.component';
import { ItemRowContainerComponent } from '../lib/components/items/ItemRowContainer/ItemRowContainerComponent';
import { ItemsContainerComponent } from '../lib/components/items/ItemsContainer/ItemsContainerComponent';
import { CostLibrarySettingsComponent } from '../lib/components/cost-libraries/cost-library-settings/cost-library-settings.component';
import { EditAssembliesContainerComponent } from './components/assemblies/edit-assemblies-container/edit-assemblies-container.component';
import { EditAssembliesHeaderComponent } from './components/assemblies/edit-assemblies-header/edit-assemblies-header.component';
import { EditMemberComponent } from './components/assemblies/edit-member/edit-member.component';
import { EditVariableComponent } from './components/assemblies/edit-variable/edit-variable.component';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
// import { MepAuthGuard } from '@hcworkspace/ecui/mepauthenticate';
// import { LicenseGuard, CustomerGuard } from '@hcworkspace/ecui/meplicense';
//import { TwineFeatureGuard } from '@hcworkspace/ecui/twine-persist';
import { LibrariesComponent } from './containers/libraries/libraries.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ModalUrlService, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TwineuiWorkBreakdownStructuresFeatureModule } from 'libs/ecui/twineui/work-breakdown-structures/feature/src/lib/twineui-work-breakdown-structures-feature.module';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { HttpClientModule } from '@angular/common/http';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedNavigationFeatureModule } from '@hcworkspace/shared/navigation/feature';
import { CostLibraryImportPopupComponent } from './components/cost-library-import-popup/cost-library-import-popup.component';
//import { AccessGuard } from '@hcworkspace/shared/application-guard/data-access';

//const authGuards: any[] = [MepAuthGuard, LicenseGuard, CustomerGuard, TwineFeatureGuard];
const authGuards: any[] = [MepAuthenticateGuard];

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'cost', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'costs/create', component: CreateCostlibraryComponent, canActivate: [...authGuards] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [...authGuards] },
  { path: 'wbsType', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'units', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'formulas', component: LibrariesComponent, canActivate: [...authGuards] },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    ScrollingModule,
    DragDropModule,
    TranslocoModule,
    UiCommonModule,
    UtilsCommonModule,
    HttpClientModule,
    TwineuiWorkBreakdownStructuresFeatureModule,
    TranslocoLocaleModule.init(),
    TwineSharedComponentsModule,
    SharedNavigationFeatureModule,
  ],
  declarations: [
    CostLibraryImportPopupComponent,
    CreateCostlibraryComponent,
    LibrariesComponent,
    CostLibrariesComponent,
    ViewCostLibrariesComponent,
    ItemRowContainerComponent,
    ItemsContainerComponent,
    CostLibrarySettingsComponent,
    EditAssembliesHeaderComponent,
    EditAssembliesContainerComponent,
    EditMemberComponent,
    EditVariableComponent,
    SystemlevelTablesComponent,
    AssembliesContainerComponent,
    CostLibraryComponent,
  ],
  providers: [CreateCostlibraryComponent],
  exports: [EditVariableComponent],
})
export class TwineuiCostLibraryFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(['libraries/costs/create']);
  }
}
