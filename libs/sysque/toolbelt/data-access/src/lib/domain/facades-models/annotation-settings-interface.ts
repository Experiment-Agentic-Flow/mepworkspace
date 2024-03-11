import { InjectionToken } from "@angular/core";
import { AnnotationSettingsTabType } from "@hcworkspace/sysque/toolbelt/feature";

export interface IAnnotationSettingsInterface {
    selectedTab: AnnotationSettingsTabType;
    reload(): void;
}
export const ANNOTATION_SETTINGS_TOKEN = new InjectionToken<IAnnotationSettingsInterface>('ANNOTATION_SETTINGS_TOKEN');