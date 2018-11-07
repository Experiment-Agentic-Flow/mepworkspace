import { TicksheetConfig } from "./ticksheetConfig";
import { InjectionToken } from "@angular/core";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionToken used to import the config object, provided from the outside
 */
export const TicksheetConfigService = new InjectionToken<TicksheetConfig>("TicksheetConfig");
