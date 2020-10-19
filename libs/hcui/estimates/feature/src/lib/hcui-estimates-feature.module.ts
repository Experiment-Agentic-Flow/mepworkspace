import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateComponent } from './components/create/create.component';
import { TermsGuardService } from '@hcworkspace/shared/terms-of-service/data-access';
import {
  DxButtonModule,
  DxPopupModule,
  DxMenuModule,
  DxTextBoxModule,
  DxFormModule,
  DxValidationSummaryModule,
  DxScrollViewModule,
  DxDropDownButtonModule,
  DxRadioGroupModule
} from 'devextreme-angular';
import { ViewComponent } from './components/view/view.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { NewestimateComponent } from './components/newestimate/newestimate.component';
import { StartsWithPipe, ContainsPipe } from './components/view/list-filters.pipe';
import { StoreModule } from '@ngrx/store';
import { EstimateNameComponent } from './components/estimate-name/estimate-name.component';

import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';
import { DupestimateComponent } from './components/dupestimate/dupestimate.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FeatureToggleModule } from 'ngx-feature-toggle';

import { UiCommonModule } from '@hcworkspace/ui-common';
import { AccessGuard } from '@hcworkspace/meplicense';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';

export const estimatesRoutes: Route[] = [
  {
    path: '',
    component: EstimatesComponent,
    canActivate: [MepAuthGuard, AccessGuard, TermsGuardService],
    resolve: {
      EstimatesResolverService,
      user: UserResolverService
    }
  }
];

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    UiCommonModule,
    DxButtonModule,
    DxPopupModule,
    DxMenuModule,
    DxTextBoxModule,
    DxFormModule,
    DxValidationSummaryModule,
    DxScrollViewModule,
    DxDropDownButtonModule,
    DxRadioGroupModule,
    UtilsCommonModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    EstimatesComponent,
    CreateComponent,
    ViewComponent,
    NewestimateComponent,
    StartsWithPipe,
    ContainsPipe,
    EstimateNameComponent,
    DupestimateComponent
  ],
  providers: [EstimatesResolverService, UserResolverService]
})
export class HcuiEstimatesFeatureModule {}
