import { SpecificationSettingsDialog } from './specification-settings-dailog';
import { CircuitParameterContainerComponent } from '../../../../../feature/src/lib/components/circuit-parameter-container/circuit-parameter-container.component';
import { SpecificationSettingsInfo } from '../../models/specification-settings';
import { SysquePopupConfig } from "../../models/sysque-popup-config";

describe('SpecificationSettingsDialog', () => {
    let specificationSettingsDialog: SpecificationSettingsDialog;
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
        specificationSettingsDialog = new SpecificationSettingsDialog();
        sysquePopupConfig = {} as SysquePopupConfig;
    });

    it('should create an instance of SpecificationSettingsComponent', () => {
        specificationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.component).toEqual(CircuitParameterContainerComponent);
    });

    it('should set the correct data for SpecificationSettingsInfo', () => {
        specificationSettingsDialog.create(sysquePopupConfig);
        const specificationSettingsInfo = sysquePopupConfig.data as SpecificationSettingsInfo;
        expect(specificationSettingsInfo.selectedTabName).toBeUndefined();
    });

    it('should set the correct properties for SysquePopupConfig', () => {
        specificationSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.dragEnabled).toEqual(true);
        expect(sysquePopupConfig.visible).toEqual(true);
        expect(sysquePopupConfig.width).toEqual(1500);
        expect(sysquePopupConfig.height).toEqual(970);
        expect(sysquePopupConfig.componentTitle).toEqual('Specification Settings');
        expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
        expect(sysquePopupConfig.showCloseButton).toEqual(true);
    });
});