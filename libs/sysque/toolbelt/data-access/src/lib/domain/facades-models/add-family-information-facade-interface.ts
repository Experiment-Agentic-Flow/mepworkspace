import { InjectionToken } from "@angular/core";

export interface IAddFamilyInformationFacade {

    showWindow(): void;
}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>('ADD_FAMILY_INFORMATION_FACADE_TOKEN');