import { LicenseModule } from '@hcworkspace/license';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxPopoverModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { HttpClientModule } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { DrawingsModule } from '@hcworkspace/drawings';
import { PersistModule } from '@hcworkspace/persist';
import { AdminpicklistModule } from '@hcworkspace/adminpicklist';
import { PicklistModule } from '@hcworkspace/picklist';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { RedirectGuard } from './services/redirect.guard';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { CloseoutModule } from '@hcworkspace/closeout';
import { SummaryModule } from '@hcworkspace/summary';
import { TwinePersistModule } from '@hcworkspace/twine-persist';
import { TwineLibrariesModule } from '@hcworkspace/twine-libraries';
import { MatIconModule, MatIconRegistry } from '@angular/material';
import { DomSanitizer } from "@angular/platform-browser";
// TODO: Add app to paths in tsconfig
import { CommonSvgIconCollection } from "../assets/images/CommonSvgIconCollection";
import { NavigationSvgIconCollection } from "../assets/images/NavigationSvgIconCollection";
import { WizardSvgIconCollection } from "../assets/images/WizardSvgIconCollection";
import { summaryConfig } from './module-configs/summaryConfig';

import { TwineCommonModule } from "../../../../libs/twine-libraries/src/lib/common/twine-common.module"
// TODO: Location and sharing w/ others
import { TwineLocComponent } from './TwineLocComponent';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { TwineCommonDirectivesModule } from 'libs/twine-libraries/src/lib/common/directives/twine-common-directives.module';
import { TwineCommonSimpleControlsModule } from 'libs/twine-libraries/src/lib/common/simple-controls/twine-common-simple-controls.module';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

@NgModule({
  declarations: [AppComponent, ParentnavComponent, TwineLocComponent],
  providers: [

  ],
  imports: [
    UtilsCommonModule,
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    AuthenticateModule,
    // TODO: Remove hcui specific ones
    /*EstimatesModule,
    TakeoffModule,
    DrawingsModule.forRoot(drawingsConfig),
    TicksheetModule,
    AdminpicklistModule,
    SummaryModule.forRoot(summaryConfig),
    CloseoutModule,
    PicklistModule,*/
    MatIconModule,
    PersistModule.forRoot(persistConfig),
    LoggerModule.forRoot(loggerConfig),
    LicenseModule,
    TwineLibrariesModule,
    TwinePersistModule.forRoot(persistConfig),
    StoreModule.forRoot (reducers, {metaReducers} ),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreRouterConnectingModule.forRoot(),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    TwineCommonModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(
    sanitizer: DomSanitizer,
    iconRegistry: MatIconRegistry) {

    CommonSvgIconCollection.register(iconRegistry, sanitizer);
    NavigationSvgIconCollection.register(iconRegistry, sanitizer);
    WizardSvgIconCollection.register(iconRegistry, sanitizer);
  }
}
