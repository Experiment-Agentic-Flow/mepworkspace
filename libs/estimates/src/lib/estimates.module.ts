import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateComponent } from './components/create/create.component';
import { EulaGuardService, RegionGuardService } from '@hcworkspace/authenticate';
import { EstimatesnavComponent } from './components/estimatesnav/estimatesnav.component';
import { DxButtonModule, DxPopupModule, DxMenuModule, DxTextBoxModule, DxFormModule, DxValidationSummaryModule, DxScrollViewModule, DxDropDownButtonModule } from 'devextreme-angular';
import { ViewComponent } from './components/view/view.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { NewestimateComponent } from './components/newestimate/newestimate.component';
import { StartsWithPipe, ContainsPipe } from './components/view/list-filters.pipe';
import { StoreModule } from '@ngrx/store';
import { estimatesReducer, initialStateEst, EstimatesEffects } from '@hcworkspace/persist';
import { EffectsModule } from '@ngrx/effects';
import { EstimateNameComponent } from './components/estimate-name/estimate-name.component';
import { UiCommonModule } from '@hcworkspace/ui-common';

import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';
import { MepcustomerGuard, MepEmsLicenseGuard } from '@hcworkspace/meplicense';
import { DupestimateComponent } from './components/dupestimate/dupestimate.component';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { MepFeatureGuard } from '@hcworkspace/mepfeature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EditEstimateStatusComponent } from './components/edit-estimate-status/edit-estimate-status.component';

export const estimatesRoutes: Route[] = [
  { path: '', component: EstimatesComponent, canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, RegionGuardService],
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
    AngularFontAwesomeModule,
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: initialStateEst
    }),
    EffectsModule.forFeature([EstimatesEffects]),
    DxButtonModule, DxPopupModule, DxMenuModule, DxTextBoxModule, DxFormModule, DxValidationSummaryModule, DxScrollViewModule, DxDropDownButtonModule,
    UtilsCommonModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    EstimatesComponent, CreateComponent, EstimatesnavComponent,
    ViewComponent, NewestimateComponent, StartsWithPipe, ContainsPipe,
    EstimateNameComponent,
    DupestimateComponent,
    EditEstimateStatusComponent
  ],
  providers: [EstimatesResolverService, UserResolverService]
})
export class EstimatesModule {  }
