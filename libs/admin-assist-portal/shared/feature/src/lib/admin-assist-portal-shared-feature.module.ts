import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ColumnChooserComponent } from './containers/column-chooser/column-chooser.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { InfoModalComponent } from './containers/info-modal/info-modal.component';
import { GridPaginationComponent } from './containers/grid-pagination/grid-pagination.component';
import { AddressFormatPipe } from './pipes/address-format.pipe';
import { PhoneNumberFormatPipe } from './pipes/phone-number-format.pipe';
import { UserNameFormatPipe } from './pipes/user-name-format.pipe';
import { CompanyStatusFormatPipe } from './pipes/company-status.pipe';
import { NoDataPipe } from './pipes/no-data.pipe';
import { CommaSeparatorPipe } from './pipes/comma-separator.pipe';
import { CommunicationMethodFormatPipe } from './pipes/communication-method.pipe';
import { UserRoleTypeDisplayPipe } from './pipes/user-role-type-display.pipe';
import { AvailableFiltersPipe } from './pipes/available-filters.pipe';
import { FilterTypePipe } from './pipes/filter-type.pipe';
import { FilterLabelPipe } from './pipes/filter-label.pipe';
import { StepperComponent } from './containers/stepper/stepper.component';
import { ShortNameFormatPipe } from './pipes/short-name-format.pipe';
import { AdminAssistPortalSharedDataAccessModule } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { CustomTimeFormatPipe } from './pipes/date-time.pipe';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DragDropModule,
    MatExpansionModule,
    SharedUserInterfaceMepSliderPanelModule,
    AdminAssistPortalSharedDataAccessModule
  ],
  declarations: [
    StepperComponent,
    InfoModalComponent,
    ColumnChooserComponent,
    GridPaginationComponent,
    //Pipes
    NoDataPipe,
    AddressFormatPipe,
    CommaSeparatorPipe,
    PhoneNumberFormatPipe,
    UserNameFormatPipe,
    ShortNameFormatPipe,
    CompanyStatusFormatPipe,
    CommunicationMethodFormatPipe,
    UserRoleTypeDisplayPipe,
    AvailableFiltersPipe,
    FilterTypePipe,
    FilterLabelPipe,
    CustomTimeFormatPipe
  ],
  exports: [
    StepperComponent,
    InfoModalComponent,
    ColumnChooserComponent,
    GridPaginationComponent,
    //Pipes
    NoDataPipe,
    AddressFormatPipe,
    CommaSeparatorPipe,
    PhoneNumberFormatPipe,
    UserNameFormatPipe,
    ShortNameFormatPipe,
    CompanyStatusFormatPipe,
    CommunicationMethodFormatPipe,
    UserRoleTypeDisplayPipe,
    AvailableFiltersPipe,
    FilterTypePipe,
    FilterLabelPipe,
    CustomTimeFormatPipe
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalSharedFeatureModule {}
