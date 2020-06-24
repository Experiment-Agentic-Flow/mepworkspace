import { InjectionToken } from "@angular/core";
import { SettingsServiceConfig } from "./settings-service-config";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const SettingsServiceConfigService = new InjectionToken<SettingsServiceConfig>("SettingsService");