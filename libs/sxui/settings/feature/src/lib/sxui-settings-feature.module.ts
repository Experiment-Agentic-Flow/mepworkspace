import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsComponent } from './components/settings/settings.component';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { NotificationSettingsComponent } from './components/notification-settings/notification-settings.component';
import { IntegrationSettingsComponent } from './components/integration-settings/integration-settings.component';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxDropDownButtonModule,
  DxPopupModule,
  DxRadioGroupModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTextBoxModule,
  DxToolbarModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { ConfirmationPopupComponent } from './components/confirmation-popup/confirmation-popup.component';
import { CorrespondenceContactsTemplateComponent } from './components/notification-settings/templates/correspondence-contacts-template.component';
import { CorrespondenceTypeTemplateComponent } from './components/notification-settings/templates/correspondence-type-template.component';
import { CorrespondenceTypeHeaderTemplateComponent } from './components/notification-settings/templates/correspondence-type-header-template.component';
import { CorrespondenceFrequencyTemplateComponent } from './components/notification-settings/templates/correspondence-frequency-template.component';
import { CorrespondenceHeaderCustomCellTemplateComponent } from './components/notification-settings/templates/correspondence-header-custom-cell-template';

export const settingsFeatureRoute: Route[] = [
  {
    path: '',
    canDeactivate: [CanDeactivateGuard],
    component: SettingsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(settingsFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
    DxDataGridModule,
    SharedUserInterfaceMepChipsModule,
    SharedUserInterfaceMepGridModule,
    DxDropDownButtonModule,
    DxButtonModule,
    DxCheckBoxModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxToolbarModule,
    DxTagBoxModule,
    SharedUserInterfaceToggleButtonModule,
    DxRadioGroupModule,
    DxPopupModule,
    FormsModule,
    ReactiveFormsModule,
    DxDropDownBoxModule,
    DxTreeViewModule
  ],
  declarations: [
    SettingsComponent,
    NotificationSettingsComponent,
    IntegrationSettingsComponent,
    CorrespondenceContactsTemplateComponent,
    CorrespondenceTypeTemplateComponent,
    CorrespondenceTypeHeaderTemplateComponent,
    CorrespondenceFrequencyTemplateComponent,
    ConfirmationPopupComponent,
    CorrespondenceHeaderCustomCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiSettingsFeatureModule { }
