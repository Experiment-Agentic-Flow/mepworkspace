import { InjectionToken } from "@angular/core";

export interface IAddFamilyInformationWithDiagramFacade {

    showWindow(): void;
}

export const ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationWithDiagramFacade>('ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN');