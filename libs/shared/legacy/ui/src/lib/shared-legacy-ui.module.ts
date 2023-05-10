import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxListModule, DxSelectBoxModule, DxPopupModule, DxSwitchModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SpinnerDirective } from './components/notifications/spinner.directive';
import { CountrySelectComponent } from './components/country-select/country-select.component';
import { AddressComponent } from './components/inputs/address/address.component';
import { TranslocoModule } from '@ngneat/transloco';
import { ClearButtonDirective } from './components/directives/clear-button.directive';
import { DialogModule } from '@ngneat/dialog';
import { UniqueItemNameDirective } from './components/directives/unique-item-name.directive';
import { EmailInputComponent } from './components/email-input/email-input.component';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    NgSelectModule,
    SharedUserInterfaceDirectivesModule,
    DxPopupModule,
    DialogModule.forRoot(),
    DxSwitchModule,
  ],
  exports: [
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
  ],
  declarations: [
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
  ],
})
export class SharedLegacyUiModule { }
