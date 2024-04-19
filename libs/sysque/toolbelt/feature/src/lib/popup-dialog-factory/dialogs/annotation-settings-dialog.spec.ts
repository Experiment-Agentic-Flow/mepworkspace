/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
 

import { AnnotationSettingsComponent } from "../../components/workspace/annotation-settings/annotation-settings.component";
import { AnnotationSettingsInfo } from "../../models/annotation-settings";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { AnnotationSettingsDialog } from "./annotation-settings-dialog";


describe('AnnotationSettingsDialog', () => {
    let annotationSettingsDialog: AnnotationSettingsDialog;
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
        annotationSettingsDialog = new AnnotationSettingsDialog();
        sysquePopupConfig = {} as SysquePopupConfig;
    });

    it('should create an instance of AnnotationSettingsComponent', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.component).toEqual(AnnotationSettingsComponent);
    });

    it('should set the correct data for AnnotationSettingsInfo', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        const annotationSettingsInfo = sysquePopupConfig.data as AnnotationSettingsInfo;
        expect(annotationSettingsInfo.saveButtonName).toEqual('Save');
        expect(annotationSettingsInfo.applyToSelectionButtonName).toEqual('Apply to Selection');
        expect(annotationSettingsInfo.discardButtonName).toEqual('Discard');
    });

    it('should set the correct properties for SysquePopupConfig', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.width).toEqual(1490);
        expect(sysquePopupConfig.height).toEqual(823);
        expect(sysquePopupConfig.componentTitle).toEqual('Annotation Settings');
    });
});