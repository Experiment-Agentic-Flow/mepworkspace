import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, RouterOutlet } from '@angular/router';
import { AppComponent } from './app.component';
import { NxWelcomeComponent } from './nx-welcome.component';
import { LoginComponent } from './login/login.component';
import { HttpClientModule } from '@angular/common/http';
import { DataSharingConfig, DataSharingModule, ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { AppRoutingModule } from './app-routing.module';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';
import { AuthGuard } from './guards/auth-guard';
import { HomePageComponent } from './home-page/home-page.component';
import { AppEndpointModule } from './app-endpoint.module';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';

@NgModule({
  declarations: [AppComponent, NxWelcomeComponent, LoginComponent, AuthenticationHeaderComponent, HomePageComponent],
  imports: [AppEndpointModule, HttpClientModule, BrowserModule, AppRoutingModule, RouterOutlet],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    },
    ProfilesService,
    DataSharingConfig,
    RouterModule,
    AuthGuard,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
