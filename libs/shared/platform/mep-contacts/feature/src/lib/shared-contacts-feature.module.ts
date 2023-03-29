import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import {
  ContactsFacade,
  ContactsResolverService,
  SharedContactsDataAccessModule,
} from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { ContactsPanelComponent } from './contacts-panel/contacts-panel.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [ContactsResolverService],
    pathMatch: 'full',
    canDeactivate: [CanDeactivateGuard],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedContactsDataAccessModule,
    SharedContactsUiModule,
    TranslocoModule,
    SharedLegacyUiCommonModule,
    HcuiSharedLegacyUiModule,
    DxDataGridModule,
    DxPopupModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    FeatureToggleModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
  ],
  declarations: [ContactsComponent, ContactsPanelComponent],
  providers: [ContactsFacade, ContactsResolverService],
  exports: [ContactsPanelComponent],
})
export class SharedContactsFeatureModule {}
