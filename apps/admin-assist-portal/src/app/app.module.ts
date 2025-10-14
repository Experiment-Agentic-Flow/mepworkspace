import { NgModule } from "@angular/core";
import { AppComponent } from "./app.component";
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';
import { BrowserModule } from "@angular/platform-browser";
import { AppRoutingModule } from "./app-routing.module";
import { RouterModule } from "@angular/router";
import { AdminAssistPortalLoginFeatureModule } from '@hcworkspace/admin-assist-portal/login/feature';
import { AdminAssistPortalHomeFeatureModule } from "@hcworkspace/admin-assist-portal/home/feature";
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';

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
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader
    }),
    provideTranslocoLocale(),
  ],
  imports: [
    BrowserModule,
    RouterModule,
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule,
    ModusAngularComponentsModule,
    AdminAssistPortalLoginFeatureModule,
    AdminAssistPortalHomeFeatureModule
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}
