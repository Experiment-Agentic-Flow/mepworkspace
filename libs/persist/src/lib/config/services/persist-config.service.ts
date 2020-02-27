import { InjectionToken } from "@angular/core";
import { PersistConfig } from "@hcworkspace/data-models/estimate-models";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const PersistConfigService = new InjectionToken<PersistConfig>("PersistConfig");