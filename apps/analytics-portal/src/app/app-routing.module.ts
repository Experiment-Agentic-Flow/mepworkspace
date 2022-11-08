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

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AlertsComponent } from 'apps/analytics-portal/src/app/alerts/alerts.component';
import { DataSharingWrapperComponent } from 'apps/analytics-portal/src/app/data-sharing-wrapper/data-sharing-wrapper.component';
import { LoginComponent } from './auth/components/login/login.component';
import { AuthenticationGuard } from './auth/guards/authentication-guard';
import { ContactsComponent } from './contacts/contacts.component';
import { ForecastComponent } from './forecast/forecast.component';
import { HelpComponent } from './help/help.component';
import { SubscriptionShellComponent } from './home/components/subscriptions/subscription-shell/subscription-shell.component';
import { TermsComponent } from './home/components/terms/terms.component';
import { HomeComponent } from './home/home.component';
import { MessagesComponent } from './messages/messages.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { ReportsComponent } from './reports/reports.component';
import { ErrorComponent } from './shared/error/error.component';
import { PageNotFoundComponent } from './shared/page-not-found/page-not-found.component';
import { VideoIntroComponent } from './unauthenticated/features/video-intro/video-intro.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', component: VideoIntroComponent },
  { path: 'error', component: ErrorComponent },
  { path: 'login', component: LoginComponent },
  { path: 'terms', component: TermsComponent },
  { path: 'home', component: HomeComponent, canActivate: [AuthenticationGuard] },
  { path: 'notifications', component: NotificationsComponent, canActivate: [AuthenticationGuard] },
  { path: 'messages', component: MessagesComponent, canActivate: [AuthenticationGuard] },
  { path: 'reports', component: ReportsComponent,
    canActivate: [AuthenticationGuard],
    children:[{path: ':tab', component: ReportsComponent}]
  },
  { path: 'forecast', component: ForecastComponent,
    canActivate: [AuthenticationGuard]
  },
  { path: 'help', component: HelpComponent, canActivate: [AuthenticationGuard] },
  { path: 'tos', component: TermsComponent, canActivate: [AuthenticationGuard] },
  { path: 'unsubscribe', component: SubscriptionShellComponent, canActivate: [AuthenticationGuard]},
  { path: 'contacts', component: ContactsComponent, canActivate: [AuthenticationGuard]},
  { path: 'alerts', component: AlertsComponent, canActivate: [AuthenticationGuard]},

  //legacy routes
  { path: 'need-help-buffer', redirectTo: '/help'},

  { path: '**', component: PageNotFoundComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule]
})

export class AppRoutingModule { }
