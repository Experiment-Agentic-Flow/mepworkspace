import { NgModule } from "@angular/core";
import { AppComponent } from "./app.component";
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';
import { BrowserModule } from "@angular/platform-browser";
import { AppRoutingModule } from "./app-routing.module";
import { RouterModule } from "@angular/router";
import { AdminAssistPortalLogInFeatureModule } from '@hcworkspace/admin-assist-portal/log-in/feature';
import { AdminAssistPortalHomeFeatureModule } from "@hcworkspace/admin-assist-portal/home/feature";
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';

@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    }
  ],
  imports: [
    BrowserModule,
    RouterModule,
    AppRoutingModule,
    ModusAngularComponentsModule,
    AdminAssistPortalLogInFeatureModule,
    AdminAssistPortalHomeFeatureModule
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}
