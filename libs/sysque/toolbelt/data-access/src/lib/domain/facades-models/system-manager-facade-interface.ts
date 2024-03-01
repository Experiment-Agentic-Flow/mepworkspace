import { InjectionToken } from "@angular/core";

export interface ISystemManagerFacade {

    showWindow(): void;
}

export const SYSTEM_MANAGER_FACADE_TOKEN = new InjectionToken<ISystemManagerFacade>('SYSTEM_MANAGER_FACADE_TOKEN');