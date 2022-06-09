import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import {
  ContactsFacade,
  ContactsResolverService,
  SharedContactsDataAccessModule,
} from '@hcworkspace/shared/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/shared-legacy-ui-common';
import { DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SharedCanDeactivateGuard } from '@hcworkspace/shared-legacy-ui';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/shared-legacy-utils-common';
import { SharedContactsUiModule } from '@hcworkspace/shared/contacts/ui';
import { ContactsPanelComponent } from './contacts-panel/contacts-panel.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedUiModule } from '@hcworkspace/shared-legacy-ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { FlexLayoutModule } from '@angular/flex-layout';

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [ContactsResolverService],
    pathMatch: 'full',
    canDeactivate: [SharedCanDeactivateGuard],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedContactsDataAccessModule,
    SharedContactsUiModule,
    TranslocoModule,
    UiCommonModule,
    HcuiSharedUiModule,
    DxDataGridModule,
    DxPopupModule,
    FormsModule,
    ReactiveFormsModule,
    UtilsCommonModule,
    FeatureToggleModule,
    SharedUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    FlexLayoutModule,
  ],
  declarations: [ContactsComponent, ContactsPanelComponent],
  providers: [ContactsFacade, ContactsResolverService],
  exports: [ContactsPanelComponent],
})
export class SharedContactsFeatureModule {}
