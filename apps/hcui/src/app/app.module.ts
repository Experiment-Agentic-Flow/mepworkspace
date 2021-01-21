import { HcuiEstimateExportDataAccessModule } from './../../../../libs/hcui/estimate-export/data-access/src/lib/hcui-estimate-export-data-access.module';
import { WbsStateApiService } from './module-services/wbs-state.service';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxPopoverModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import {
  PersistModule,
  customerReducer,
  licenseReducer,
  initialStateLicense,
  initialState,
  LicenseEffects,
  CustomerEffects,
  authreducer,
  AuthEffects
} from '@hcworkspace/persist';
import { AdminpicklistModule } from '@hcworkspace/adminpicklist';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { summaryConfig } from './module-configs/summary-data-access.config';
import { HotkeyModule } from 'angular2-hotkeys';
import { utilsConfig } from './module-configs/utilsConfig';
import { DrawingsStateService } from './module-services/drawings-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { NavigationService } from './services/navigation.service';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/hcui/summary/feature';
import { SummaryFeatureStateService } from './module-services/summary-feature-state.service';
import { ApierrorComponent } from './apierror/apierror.component';
import { ContentDataStateService } from './module-services/content-data-state.service';
import { ItemLibraryContentProvidersStateService } from './module-services/item-library-content-providers-state.service';
import { StateService as ContentDataStateServiceInterface, ContentDataModule } from '@hcworkspace/content-data';
import { StateService as ItemLibraryContentProvidersStateServiceInterface } from '@hcworkspace/hcui/content-providers/item-library/feature';
import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { MepAuthApi, MepauthenticateModule, WindowToken, windowProvider } from '@hcworkspace/mepauthenticate';
import { MepAuthApiService } from './module-services/mep-auth-api.service';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import { TranslocoModule, TRANSLOCO_CONFIG, TranslocoConfig } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MepLicenseApi, MeplicenseModule } from '@hcworkspace/meplicense';
import { MepLicenseApiService } from './module-services/mep-license-api.service';
import { mepLicenseConfig } from './module-configs/mepLicenseConfig';
import { IpaddressModule } from '@hcworkspace/ipaddress';
import { ipAddressConfig } from './module-configs/ipaddressConfig';
import { MepFeatureApi, MepfeatureModule, MepFeatureAuthApi } from '@hcworkspace/mepfeature';
import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
import { MepFeatureAuthService } from './module-services/MepFeatureAuthService';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { GainsightModule } from '@hcworkspace/gainsight';
import { gainsightConfig } from './module-configs/gainsight.config';
import { StateService as LuckinsStateServiceInterface } from '@hcworkspace/luckinsmodule';
import { LuckinsStateService } from './module-services/luckins-state.service';
import { scheduleItemConfig } from './module-configs/schedule-items.config';
import { ScheduleItemsModule } from '@hcworkspace/schedule-items';
import { StateService as ScheduleItemsStateServiceInterface } from '@hcworkspace/schedule-items';
import { ScheduleItemsStateService } from './module-services/schedule-items-state.service';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AUTH_FEATURE_KEY, EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TakeoffStateService } from './module-services/takeoff-state.service';
import {
  StateService as TakeoffStateServiceInterface,
  HcuiTakeoffDataAccessModule
} from '@hcworkspace/hcui/takeoff/data-access';
import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/application-settings';
import { HcuiItemManagerDataAccessModule } from '@hcworkspace/hcui/item-manager/data-access';
import { HcuiItemManagerFeatureModule, ItemManagerStateService as ItemManagerStateServiceInterface } from '@hcworkspace/hcui/item-manager/feature';
import { StateService as EstimatesStateServiceInterface } from '@hcworkspace/hcui/estimates/feature';
import { EstimatesStateService } from './module-services/estimates-state.service';
import { ScheduleItemsNavigationService } from '@hcworkspace/schedule-items';
import { itemManagerConfig } from './module-configs/item-manager.config';
import { closeoutConfig } from './module-configs/closeoutConfig';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiCloseoutFeatureModule } from '@hcworkspace/hcui/closeout/feature';
import { SharedContactsFeatureModule } from '@hcworkspace/shared/contacts/feature';
import { StateService as ContactsStateServiceInterface } from '@hcworkspace/shared/contacts/feature';
import { ContactsStateService } from './module-services/contacts-state.service';
import { estimatesConfig } from './module-configs/estimatesConfig';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateTakeoffDataAccessModule } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { HcuiEstimateTakeoffFeatureModule } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ApplicationSettingsModule } from '@hcworkspace/application-settings';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import * as env from '../environments/environment';
import { luckinsConfig } from './module-configs/luckins.config';
import {
  SharedContentProvidersLuckinsDataAccessModule,
  StateService as LuckinsDataAccessStateServiceInterface
} from '@hcworkspace/shared/content-providers/luckins/data-access';
import { SharedContentProvidersTopazDataAccessModule } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { luckinsDataAccessConfig } from './module-configs/luckins-data-access.config';
import { topazDataAccessConfig } from './module-configs/topaz-data-access.config';
import { itemLibraryDataAccessConfig } from './module-configs/item-library-data-access.config';
import { SharedContactsDataAccessModule } from '@hcworkspace/shared/contacts/data-access';
import { SharedSitesDataAccessModule } from '@hcworkspace/shared/sites/data-access';
import { SharedSitesFeatureModule } from '@hcworkspace/shared/sites/feature';
import { contactsConfig } from './module-configs/contactsConfig';
import { sitesConfig } from './module-configs/sitesConfig';
import { HcuiPicklistDataAccessModule } from '@hcworkspace/hcui/picklist/data-access';
import { picklistDataAccessConfig } from './module-configs/picklist-data-access.config';
import { PicklistNavigationService, HcuiPicklistFeatureModule } from '@hcworkspace/hcui/picklist/feature';
import { takeoffConfig } from './module-configs/takeoff.config';
import { EstimateTakeoffStateService } from './module-services/estimate-takeoff-state.service';
import { StateService as EstimateTakeoffStateServiceInterface } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { LuckinsDataAccessStateService } from './module-services/luckins-data-access-state.service';
import { SharedTermsOfServiceDataAccessModule, StateService as TermsStateServiceInterface } from '@hcworkspace/shared/terms-of-service/data-access';
import { termsConfig } from './module-configs/termsConfig';
import { TermsStateService } from './module-services/terms-state.service';
import { CloseoutStateApiService } from './module-services/closeout-state.service'
import { CloseoutStateService as CloseoutStateServiceInterface } from '@hcworkspace/hcui/closeout/feature';
import { StateService as UtilsCommonStateServiceInterface } from '@hcworkspace/utils-common';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { buildingDataDataAccessConfig } from './module-configs/building-data-data-access.config';
import { SharedContentProvidersBuildingDataDataAccessModule } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { HcuiDrawingsDataAccessModule } from '@hcworkspace/hcui/drawings/data-access';
import { DrawingsNavigationService } from '@hcworkspace/hcui/drawings/feature';
import { StateService as DrawingsStateServiceInterface } from '@hcworkspace/hcui/drawings/feature';
import { StateService as DrawingsDataAccessStateServiceInterface } from '@hcworkspace/hcui/drawings/data-access';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { estimateTakeoffConfig } from './module-configs/estimate-takeoff.config';
import { ItemManagerApiService } from './module-services/item-manager-state.service';
import { HcuiContentProvidersItemLibraryDataAccessModule } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { HcuiSummaryDataAccessModule } from '@hcworkspace/hcui/summary/data-access';
import { HttpinterceptService } from './services/httpintercept.service';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';
import { mcaaDataAccessConfig } from './module-configs/mcaa-data-access.config';
import { HcuiMcaaFeatureModule, StateService as McaaFeatureStateServiceInterface } from '@hcworkspace/hcui/mcaa/feature';
import { McaaFeatureStateService } from './module-services/mcaa-feature-state.service';
import { GraphicalTakeoffStateService } from './module-services/graphical-takeoff-state.service';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { HcuiWbsDataAccessModule } from '@hcworkspace/hcui/wbs/data-access';
import { wbsConfig } from './module-configs/wbsConfig';
import { WbsStateService as WbsStateServiceInterface } from '@hcworkspace/hcui/wbs/data-access';
import { HcuiContractsFeatureModule } from '@hcworkspace/hcui/contracts/feature';
import { HcuiContractsDataAccessModule } from '@hcworkspace/hcui/contracts/data-access';
import { EstimateExportStateService as EstimateExportStateServiceInterface} from './module-services/estimate-export-state.service';
import { StateService as EstimateExportStateService } from '@hcworkspace/hcui/estimate-export/data-access';

@NgModule({
  declarations: [AppComponent, ParentnavComponent, ApierrorComponent, EstimateSetupComponent, SettingsMenuComponent],
  providers: [
    { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: DrawingsStateServiceInterface, useExisting: DrawingsStateService },
    { provide: ScheduleItemsStateServiceInterface, useExisting: ScheduleItemsStateService },
    { provide: ContentDataStateServiceInterface, useExisting: ContentDataStateService },
    { provide: ItemLibraryContentProvidersStateServiceInterface, useExisting: ItemLibraryContentProvidersStateService },
    { provide: LuckinsStateServiceInterface, useExisting: LuckinsStateService },
    { provide: TakeoffStateServiceInterface, useExisting: TakeoffStateService },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: ContactsStateServiceInterface, useExisting: ContactsStateService },
    { provide: MepAuthApi, useExisting: MepAuthApiService },
    { provide: MepLicenseApi, useExisting: MepLicenseApiService },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsApiService },
    { provide: ItemManagerStateServiceInterface, useExisting: ItemManagerApiService },
    { provide: EstimateTakeoffStateServiceInterface, useExisting: EstimateTakeoffStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: CloseoutStateServiceInterface, useExisting: CloseoutStateApiService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: GraphicalTakeoffStateService },
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: EstimateExportStateService, useExisting: EstimateExportStateServiceInterface },
    {
      provide: ScheduleItemsNavigationService,
      useExisting: NavigationService
    },
    {
      provide: DrawingsNavigationService,
      useExisting: NavigationService
    },
    {
      provide: LuckinsDataAccessStateServiceInterface,
      useExisting: LuckinsDataAccessStateService
    },
    { provide: WindowToken, useFactory: windowProvider },
    {
      provide: PicklistNavigationService,
      useExisting: NavigationService
    },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig
    },
    translocoLoader,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpinterceptService,
      multi: true
    },
    {
      provide: McaaFeatureStateServiceInterface,
      useExisting: McaaFeatureStateService
    },
    {
      provide: WbsStateServiceInterface,
      useExisting: WbsStateApiService
    }
  ],
  imports: [
    UtilsCommonModule.forRoot(utilsConfig),
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    HotkeyModule.forRoot(),
    HcuiEstimatesFeatureModule,
    TakeoffModule,
    HcuiTakeoffDataAccessModule.forRoot(takeoffConfig),
    HcuiDrawingsDataAccessModule.forRoot(drawingsConfig),
    ScheduleItemsModule.forRoot(scheduleItemConfig),
    HcuiItemManagerDataAccessModule.forRoot(itemManagerConfig),
    HcuiItemManagerFeatureModule,
    AdminpicklistModule,
    LuckinsModule.forRoot(luckinsConfig),
    SharedContentProvidersLuckinsDataAccessModule.forRoot(luckinsDataAccessConfig),
    SharedContentProvidersTopazDataAccessModule.forRoot(topazDataAccessConfig),
    HcuiContentProvidersItemLibraryDataAccessModule.forRoot(itemLibraryDataAccessConfig),
    SharedContentProvidersBuildingDataDataAccessModule.forRoot(buildingDataDataAccessConfig),
    HcuiSummaryDataAccessModule.forRoot(summaryConfig),
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiCloseoutDataAccessModule.forRoot(closeoutConfig),
    HcuiEstimatesDataAccessModule.forRoot(estimatesConfig),
    HcuiPicklistFeatureModule,
    UiCommonModule,
    LoggerModule.forRoot(loggerConfig),
    PersistModule.forRoot(persistConfig),
    ContentDataModule,
    IpaddressModule.forRoot(ipAddressConfig),
    HcuiPicklistDataAccessModule.forRoot(picklistDataAccessConfig),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false
      }
    }),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreModule.forFeature('customer', customerReducer, { initialState: initialState }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
    MepauthenticateModule.forRoot(mepAuthConfig),
    GainsightModule.forRoot(gainsightConfig),
    MeplicenseModule.forRoot(mepLicenseConfig),
    MepfeatureModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    EstimateModelsModule,
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DragDropModule,
    SharedContactsFeatureModule,
    SharedContactsDataAccessModule.forRoot(contactsConfig),
    SharedSitesFeatureModule,
    SharedSitesDataAccessModule.forRoot(sitesConfig),
    ApplicationSettingsModule.forRoot(applicationSettingsConfig),
    HcuiEstimateTakeoffDataAccessModule.forRoot(estimateTakeoffConfig),
    HcuiEstimateTakeoffFeatureModule,
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    FeatureToggleModule,
    StoreModule.forFeature(AUTH_FEATURE_KEY, authreducer),
    EffectsModule.forFeature([AuthEffects]),
    HcuiMcaaDataAccessModule.forRoot(mcaaDataAccessConfig),
    HcuiMcaaFeatureModule,
    HcuiWbsDataAccessModule.forRoot(wbsConfig),
    HcuiEstimateExportDataAccessModule,
    HcuiContractsFeatureModule,
    HcuiContractsDataAccessModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor() {}
}
