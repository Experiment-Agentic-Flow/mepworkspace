import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxListModule, DxSelectBoxModule, DxPopupModule, DxSwitchModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { CountrySelectComponent } from './components/country-select/country-select.component';
import { AddressComponent } from './components/inputs/address/address.component';
import { TranslocoModule } from '@jsverse/transloco';
import { ClearButtonDirective } from './components/directives/clear-button.directive';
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
    DxSwitchModule,
  ],
  exports: [
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
  ],
  declarations: [
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
  ],
})
export class SharedLegacyUiModule { }
