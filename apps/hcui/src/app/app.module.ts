import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxPopoverModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { HttpClientModule } from '@angular/common/http';
import { AuthenticateModule, StateService as CustomerStateServiceInterface } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { DrawingsModule } from '@hcworkspace/drawings';
import { PersistModule, customerReducer, licenseReducer, initialStateLicense, initialStateCust, LicenseEffects, CustomerEffects, StateService as PersistStateServiceInterface } from '@hcworkspace/persist';
import { AdminpicklistModule } from '@hcworkspace/adminpicklist';
import { PicklistModule } from '@hcworkspace/picklist';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { CloseoutModule } from '@hcworkspace/closeout';
import { SocketsModule } from '@hcworkspace/sockets';
import { socketsConfig } from './module-configs/socketsConfig';
import { SummaryModule } from '@hcworkspace/summary';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { summaryConfig } from './module-configs/summaryConfig';
import { HotkeyModule } from 'angular2-hotkeys';
import { utilsConfig } from './module-configs/utilsConfig';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/summary';
import { StateService as DrawingStateServiceInterface } from '@hcworkspace/drawings';
import { DrawingsStateService } from './module-services/drawings-state.service';
import { PicklistNavigationService } from '@hcworkspace/picklist';
import { NavigationService } from './services/navigation.service';
import { SummaryStateService } from './module-services/summary-state.service';
import { ApierrorComponent } from './apierror/apierror.component';
import { luckinsConfig } from './module-configs/luckinsConfig';
import { ContentDataStateService } from './module-services/content-data-state.service';
import { PersistStateService } from './module-services/persist-state.service';
import { StateService as ContentDataStateServiceInterface, ContentDataModule } from '@hcworkspace/content-data';
import { StateService as ShareStateServiceInterface, ShareModule } from '@hcworkspace/share';
import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { authConfig } from './module-configs/authConfig';
import { MepAuthApi, MepauthenticateModule } from '@hcworkspace/mepauthenticate';
import { MepAuthApiService } from './module-services/MepAuthApi.service';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import { TranslocoModule, TRANSLOCO_CONFIG, TranslocoConfig } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MepLicenseApi, MeplicenseModule } from '@hcworkspace/meplicense';
import { MepLicenseApiService } from './module-services/MepLicenseApi.service';
import { mepLicenseConfig } from './module-configs/mepLicenseConfig';
import { IpaddressModule } from '@hcworkspace/ipaddress';
import { ipaddressConfig } from './module-configs/ipaddressConfig';
import { MepFeatureApi, MepfeatureModule } from '@hcworkspace/mepfeature';
import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { GainsightModule } from '@hcworkspace/gainsight';
import { gainsightConfig } from './gainsight/gainsightConfig';
import { DrawingsResolverService } from './services/resolvers/drawings-resolver.service';
import { StateService as LuckinsStateServiceInterface } from '@hcworkspace/luckinsmodule';
import { LuckinsStateService } from './module-services/luckins-state.service';
import { ShareStateService } from './module-services/share-state.service';
import { scheduleItemConfig } from './module-configs/schedule-items.config';
import { ScheduleItemsModule } from '@hcworkspace/schedule-items';
import { StateService as ScheduleItemsStateServiceInterface } from '@hcworkspace/schedule-items';
import { ScheduleItemsStateService } from './module-services/schedule-items-state.service';
import { CustomerStateService } from './module-services/customer-state.service';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TakeoffStateService } from './module-services/takeoff-state.service';
import { StateService as TakeoffStateServiceInterface} from '@hcworkspace/takeoff';
import { ItemManagerModule } from '@hcworkspace/item-manager';
import { StateService as EstimatesStateServiceInterface} from '@hcworkspace/estimates';
import { EstimatesStateService } from './module-services/estimates-state.service';
import { ScheduleItemsNavigationService } from '@hcworkspace/schedule-items';
import { itemManagerConfig } from './module-configs/item-manager.config';

// WIP for Wijmo
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import * as wijmo from '@grapecity/wijmo';

@NgModule({
  declarations: [AppComponent, ParentnavComponent, ApierrorComponent, EstimateSetupComponent],
  providers: [
    DrawingsResolverService,
    { provide: SummaryStateServiceInterface, useExisting: SummaryStateService },
    { provide: DrawingStateServiceInterface, useExisting: DrawingsStateService },
    { provide: ScheduleItemsStateServiceInterface, useExisting: ScheduleItemsStateService },
    { provide: ContentDataStateServiceInterface, useExisting: ContentDataStateService },
    { provide: LuckinsStateServiceInterface, useExisting: LuckinsStateService },
    { provide: PersistStateServiceInterface, useExisting: PersistStateService },
    { provide: CustomerStateServiceInterface, useExisting: CustomerStateService },
    { provide: ShareStateServiceInterface, useExisting: ShareStateService },
    { provide: TakeoffStateServiceInterface, useExisting: TakeoffStateService },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: MepAuthApi, useExisting: MepAuthApiService},
    { provide: MepLicenseApi, useExisting: MepLicenseApiService},
    { provide: MepFeatureApi, useExisting: MepFeatureApiService},
    {
      provide: ScheduleItemsNavigationService,
      useExisting: NavigationService
    },
    {
      provide: PicklistNavigationService,
      useExisting: NavigationService
    },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig
    },
    translocoLoader
  ],
  imports: [
    UtilsCommonModule.forRoot(utilsConfig),
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    HotkeyModule.forRoot(),
    EstimatesModule,
    TakeoffModule,
    DrawingsModule.forRoot(drawingsConfig),
    ScheduleItemsModule.forRoot(scheduleItemConfig),
    ItemManagerModule.forRoot(itemManagerConfig),
    AdminpicklistModule,
    LuckinsModule.forRoot(luckinsConfig),
    SummaryModule.forRoot(summaryConfig),
    CloseoutModule,
    PicklistModule,
    SocketsModule.forRoot(socketsConfig),
    UiCommonModule,
    LoggerModule.forRoot(loggerConfig),
    PersistModule.forRoot(persistConfig),
    AuthenticateModule.forRoot(authConfig),
    ContentDataModule,
    IpaddressModule.forRoot(ipaddressConfig),
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreModule.forFeature('customer', customerReducer, {initialState: initialStateCust}),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
    MepauthenticateModule.forRoot(mepAuthConfig),
    GainsightModule.forRoot(gainsightConfig),
    MeplicenseModule.forRoot(mepLicenseConfig),
    MepfeatureModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    EstimateModelsModule,
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DragDropModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor() {
    wijmo.setLicenseKey("Trimble,localhost,315594328195337#B0kegFFTil6RxQnWyRlY5NXcx2EVuVWRlpVetZEZiNFM7FXdYFlTZNlWINEOhBXbolkdp3kb7U4SkxWO4YmbyY6buFUUtJFcUhlNDZmQlpWTUNGd4MHcycnWzNHe8g6ZwoGMs3EZ784cUtmZ5o7SSN4TWpUcPVzQ8BDdBRWW7d6YaVkUyhneNR7ZstiSzQWUNZkdN5UTYx4S6ETWDJUMOhlaK3iWTVzKYhlQLNDdK3Ee4N6KaJTRyt6Z4d5aa3UNIZ4VwRFS5onNZRzdTd6Q7ZzYp5ES7N5K98mcntSbDJzZHdjYVlmUkdzYDJ4UiojITJCLiI4NBBDMFdzNiojIIJCLxkDO6UzNwITN0IicfJye#4Xfd5nIzMEMCJiOiMkIsISZy36Qg2Wbql6ViojIOJyebpjIkJHUiwiI7AzNyATMgMTM4ADMyAjMiojI4J7QiwiI4N7boxWYj3GbiojIz5GRiwiIlxmYtlmcUJiOiEmTDJCLiczMzUTOxgjMzQTO5UTMzIiOiQWSiwSfiEjdwIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TP7VGT824ZHNFdaJVaHRzTjVmTXNkWlh7ZvR4ayIWZEVEUrJmdqtCawwUQ4ElUrQzSDlFa9pFez84YxRmRrIlWZFnbhlGdMh4SxhVYOFlVBhnYO5EamlHM63yU8JWM5p5cUFmdClnYuRfWtl");
  }
}
