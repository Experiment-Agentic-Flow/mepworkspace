import { MepAuthConfig } from "./MepAuthConfig";
import { InjectionToken } from "@angular/core";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const MepAuthConfigService = new InjectionToken<MepAuthConfig>("MepAuthConfig");

export const WindowToken = new InjectionToken('Window');
export function windowProvider() { return window; }