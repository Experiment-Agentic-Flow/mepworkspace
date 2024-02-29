import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { NxWelcomeComponent } from './nx-welcome.component';
import { LoginComponent } from './login/login.component';
import { HttpClientModule } from '@angular/common/http';
import { DataSharingConfig, DataSharingModule, ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { AppRoutingModule } from './app-routing.module';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';

@NgModule({
  declarations: [
    AppComponent,
    NxWelcomeComponent,
    LoginComponent,
    AuthenticationHeaderComponent,
    AuthenticationHeaderComponent,
  ],
  imports: [HttpClientModule, BrowserModule, AppRoutingModule],
  providers: [ProfilesService, DataSharingConfig],
  bootstrap: [AppComponent],
})
export class AppModule {}
