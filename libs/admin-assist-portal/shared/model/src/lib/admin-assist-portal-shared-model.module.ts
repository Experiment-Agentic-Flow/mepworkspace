import { NgModule } from '@angular/core';
import { AddressFormatPipe } from './pipes/address-format.pipe';
import { AvailableFiltersPipe } from './pipes/available-filters.pipe';
import { CommaSeparatorPipe } from './pipes/comma-separator.pipe';
import { CommunicationMethodFormatPipe } from './pipes/communication-method.pipe';
import { CustomTimeFormatPipe } from './pipes/date-time.pipe';
import { FilterLabelPipe } from './pipes/filter-label.pipe';
import { FilterTypePipe } from './pipes/filter-type.pipe';
import { NoDataPipe } from './pipes/no-data.pipe';
import { PhoneNumberFormatPipe } from './pipes/phone-number-format.pipe';
import { ShortNameFormatPipe } from './pipes/short-name-format.pipe';
import { UserNameFormatPipe } from './pipes/user-name-format.pipe';
import { UserRoleTypeDisplayPipe } from './pipes/user-role-type-display.pipe';
import { CompanyStatusFormatPipe } from './pipes/company-status.pipe';

@NgModule({
  declarations: [
    //Pipes
    AddressFormatPipe,
    AvailableFiltersPipe,
    CommaSeparatorPipe,
    CommunicationMethodFormatPipe,
    CompanyStatusFormatPipe,
    CustomTimeFormatPipe,
    FilterLabelPipe,
    FilterTypePipe,
    NoDataPipe,
    PhoneNumberFormatPipe,
    ShortNameFormatPipe,
    UserNameFormatPipe,
    UserRoleTypeDisplayPipe,
  ],
  exports: [
    //Pipes
    AddressFormatPipe,
    AvailableFiltersPipe,
    CommaSeparatorPipe,
    CommunicationMethodFormatPipe,
    CompanyStatusFormatPipe,
    CustomTimeFormatPipe,
    FilterLabelPipe,
    FilterTypePipe,
    NoDataPipe,
    PhoneNumberFormatPipe,
    ShortNameFormatPipe,
    UserNameFormatPipe,
    UserRoleTypeDisplayPipe,
  ],
  providers: [
    //Pipes
    AddressFormatPipe,
    AvailableFiltersPipe,
    CommaSeparatorPipe,
    CommunicationMethodFormatPipe,
    CompanyStatusFormatPipe,
    CustomTimeFormatPipe,
    FilterLabelPipe,
    FilterTypePipe,
    NoDataPipe,
    PhoneNumberFormatPipe,
    ShortNameFormatPipe,
    UserNameFormatPipe,
    UserRoleTypeDisplayPipe,
  ],
})
export class AdminAssistPortalSharedModelModule {}
