import { InjectionToken } from "@angular/core";
import { CredentialConfig } from "../models/CredentialConfig";

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const CredentialConfigService = new InjectionToken<CredentialConfig>("CredentialConfig");