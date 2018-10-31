import { InjectionToken } from "@angular/core";
import { EstimatesConfig } from "../models/EstimatesConfig";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const EstimatesConfigService = new InjectionToken<EstimatesConfig>("EstimatesConfig");