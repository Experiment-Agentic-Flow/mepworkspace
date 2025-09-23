import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import {
  ContactsFacade,
  ContactsResolverService,
  SharedContactsDataAccessModule,
} from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ContactsPanelComponent } from './contacts-panel/contacts-panel.component';
import { ContactsComponent } from './contacts/contacts.component';
import { featureScopeFactory } from './transloco.scope';

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [ContactsResolverService],
    pathMatch: 'full',
    canDeactivate: [canDeactivate],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedContactsDataAccessModule,
    SharedContactsUiModule,
    TranslocoModule,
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
  providers: [
    ContactsFacade,
    ContactsResolverService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [ContactsPanelComponent],
})
export class SharedContactsFeatureModule {}
