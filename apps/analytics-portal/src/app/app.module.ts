/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { AboutComponent } from './home/components/about/about.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { AlertModule } from 'ngx-bootstrap/alert';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { CollapseModule } from 'ngx-bootstrap/collapse';
import { BsDatepickerModule, DatepickerModule } from 'ngx-bootstrap/datepicker';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { HelpComponent } from './help/help.component';
import { HomeComponent } from './home/home.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { MessagesComponent } from './messages/messages.component';
import { NgModule } from '@angular/core';
import { NotificationsComponent } from './notifications/notifications.component';
import { PageNotFoundComponent } from './shared/page-not-found/page-not-found.component';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { ProfileComponent } from './home/components/profile/profile.component';
import { ProgressbarModule } from 'ngx-bootstrap/progressbar';
import { RatingModule } from 'ngx-bootstrap/rating';
import { ReportsComponent } from './reports/reports.component';
import { SharedDataSharingUtilModule } from '@hcworkspace/shared/data-sharing/util';
import { SortableModule } from 'ngx-bootstrap/sortable';
import { SpinnerComponent } from './shared/spinner/spinner.component';
import { SuccessMessageComponent } from './shared/success-message/success-message.component';
import { SubscriptionsComponent } from './home/components/subscriptions/subscriptions.component';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { TermsComponent } from './home/components/terms/terms.component';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { UnauthenticatedHeaderComponent } from './unauthenticated/unauthenticated-header/unauthenticated-header.component';
import { UnauthenticatedFooterComponent } from './unauthenticated/unauthenticated-footer/unauthenticated-footer.component';
import { AuthModule } from './auth/auth.module';
import { OAuthModule } from 'angular-oauth2-oidc';
import { AuthInterceptorService } from './auth/interceptors/auth-interceptor.service';
import { AuthenticatedHeaderComponent } from './authenticated/components/authenticated-header/authenticated-header.component';
import { AuthenticatedFooterComponent } from './authenticated/components/authenticated-footer/authenticated-footer.component';
import { AuthenticatedNavComponent } from './authenticated/components/authenticated-nav/authenticated-nav.component';
import { VideoIntroComponent } from './unauthenticated/features/video-intro/video-intro.component';
import { GcComponent } from './unauthenticated/features/gc/gc.component';
import { BpmComponent } from './unauthenticated/features/bpm/bpm.component';
import { ReleaseNotesComponent } from './help/components/release-notes/release-notes.component';
import { CustomScrollDirective } from './directives/custom-scroll.directive';
import { ContactInformationComponent } from './help/components/contact-information/contact-information.component';
import { TrackingComponent } from './tracking/tracking.component';
import { CommonModule } from '@angular/common';
import { RefreshTokenComponent } from './shared/refresh-token/refresh-token.component';
import { ErrorComponent } from './shared/error/error.component';
import { TermsOfServiceComponent } from './shared/terms-of-service/terms-of-service.component';
import { SubscriptionShellComponent } from './home/components/subscriptions/subscription-shell/subscription-shell.component';
import { ChooseCompanyComponent } from './reports/components/choose-company/choose-company.component';
import { ContactsComponent } from './contacts/contacts.component';
import { ContactDetailComponent } from './contacts/components/contact-detail/contact-detail.component';
// eslint-disable-next-line max-len
import { SuggestedConnectionDetailComponent } from './contacts/components/suggested-connection-detail/suggested-connection-detail.component';
import { FilterPipe } from './pipes/list-filter.pipe';
import { HotToastModule } from '@ngneat/hot-toast';
import { HomeDefaultComponent } from './home/components/home-default/home-default.component';
import { HomeManufacturerComponent } from './home/components/home-manufacturer/home-manufacturer.component';
import { ReportsDefaultComponent } from './reports/components/reports-default/reports-default.component';
import { ReportsTabbedComponent } from './reports/components/reports-tabbed/reports-tabbed.component';
import { dataSharingConfig } from 'apps/analytics-portal/src/app/module-configs/data-sharing.config';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';
import { DataSharingWrapperComponent } from './data-sharing-wrapper/data-sharing-wrapper.component';
import { AlertsComponent } from './alerts/alerts.component';
import { SortAlerts } from 'apps/analytics-portal/src/app/pipes/sort-alerts.pipe';
import { AlertSetupComponent } from './alerts/alert-setup/alert-setup.component';
import { AlertsReportComponent } from './alerts/components/alerts-report/alerts-report.component';
import { ForecastComponent } from './forecast/forecast.component';
import { ForecastSelectionComponent } from './forecast/selection/forecast-selection.component';
import { ForecastReportComponent } from './forecast/report/forecast-report.component';

@NgModule({
  declarations: [
    AboutComponent,
    AppComponent,
    CustomScrollDirective,
    HelpComponent,
    HomeComponent,
    MessagesComponent,
    NotificationsComponent,
    PageNotFoundComponent,
    ProfileComponent,
    ReportsComponent,
    SpinnerComponent,
    SuccessMessageComponent,
    SubscriptionsComponent,
    TermsComponent,
    UnauthenticatedHeaderComponent,
    UnauthenticatedFooterComponent,
    GcComponent,
    BpmComponent,
    AuthenticatedHeaderComponent,
    AuthenticatedFooterComponent,
    AuthenticatedNavComponent,
    VideoIntroComponent,
    ReleaseNotesComponent,
    ContactInformationComponent,
    TrackingComponent,
    RefreshTokenComponent,
    ErrorComponent,
    TermsOfServiceComponent,
    SubscriptionShellComponent,
    ChooseCompanyComponent,
    ContactsComponent,
    SuggestedConnectionDetailComponent,
    ContactDetailComponent,
    FilterPipe,
    SortAlerts,
    HomeDefaultComponent,
    HomeManufacturerComponent,
    ReportsDefaultComponent,
    ReportsTabbedComponent,
    DataSharingWrapperComponent,
    AlertsComponent,
    AlertSetupComponent,
    AlertsReportComponent,
    ForecastComponent,
    ForecastSelectionComponent,
    ForecastReportComponent
  ],
  imports: [
    AccordionModule.forRoot(),
    AlertModule.forRoot(),
    AppRoutingModule,
    BrowserAnimationsModule,
    BrowserModule,
    BsDropdownModule.forRoot(),
    ButtonsModule.forRoot(),
    CarouselModule.forRoot(),
    CollapseModule.forRoot(),
    CommonModule,
    SharedDataSharingUtilModule.forRoot(dataSharingConfig),
    DatepickerModule.forRoot(),
    FormsModule,
    NgSelectModule,
    HttpClientModule,
    ModalModule,
    PaginationModule.forRoot(),
    PopoverModule.forRoot(),
    ProgressbarModule.forRoot(),
    RatingModule.forRoot(),
    ReactiveFormsModule,
    SortableModule.forRoot(),
    TabsModule.forRoot(),
    TimepickerModule.forRoot(),
    TooltipModule.forRoot(),
    TypeaheadModule.forRoot(),
    AuthModule,
    OAuthModule.forRoot(),
    HotToastModule.forRoot({
      dismissible: true,
      style: {
        bottom: '0'
      }
    }),
    BsDatepickerModule.forRoot()
  ],
  providers: [
    BsModalService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptorService,
      multi: true
    },
    ProfilesService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
