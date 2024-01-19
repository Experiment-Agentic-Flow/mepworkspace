import { AnnottationSettingsComponent } from "../../components/workspace/annotation-settings/annotation-settings.component";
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

    it('should create an instance of AnnottationSettingsComponent', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.component).toEqual(AnnottationSettingsComponent);
    });

    it('should set the correct data for AnnotationSettingsInfo', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        const annotationSettingsInfo = sysquePopupConfig.data as AnnotationSettingsInfo;
        expect(annotationSettingsInfo.applyButtonName).toEqual('Apply');
        expect(annotationSettingsInfo.applyToSelectionButtonName).toEqual('Apply to Selection');
        expect(annotationSettingsInfo.discardButtonName).toEqual('Discard');
    });

    it('should set the correct properties for SysquePopupConfig', () => {
        annotationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.dragEnabled).toEqual(true);
        expect(sysquePopupConfig.visible).toEqual(true);
        expect(sysquePopupConfig.width).toEqual(1500);
        expect(sysquePopupConfig.height).toEqual(973);
        expect(sysquePopupConfig.componentTitle).toEqual('Annotation Settings');
        expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
        expect(sysquePopupConfig.showCloseButton).toEqual(true);
    });
});