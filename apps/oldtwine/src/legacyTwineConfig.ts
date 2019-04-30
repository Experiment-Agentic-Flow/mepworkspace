import { InjectionToken } from "@angular/core";


export interface LegacyTwineConfig {
    legacyTwineURI: string;
}


/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const LegacyTwineConfigService = new InjectionToken<LegacyTwineConfig>("LegacyTwineConfig");