import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { NxWelcomeComponent } from './nx-welcome.component';
import { LoginComponent } from './login/login.component';
import { HttpClientModule } from '@angular/common/http';
import { DataSharingConfig, DataSharingModule, ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { AppRoutingModule } from './app-routing.module';


@NgModule({
  declarations: [AppComponent, NxWelcomeComponent, LoginComponent],
  imports: [
    HttpClientModule,
    BrowserModule,
    AppRoutingModule,
  ],
  providers: [ProfilesService, DataSharingConfig],
  bootstrap: [AppComponent],
})
export class AppModule {}
