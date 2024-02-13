/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ElectricalSettingsDialog } from './electrical-settings-dialog';
import { ElectricalSettingsComponent } from '../../components/tools/electrical-settings/electrical-settings.component';
import { ElectricalSettingsInfo } from '../../models/electrical-settings-model';

describe('ElectricalSettingsDialog', () => {
    let electricalSettingsDialog: ElectricalSettingsDialog;
    let sysquePopupConfig: SysquePopupConfig;
    beforeEach(() => {
        electricalSettingsDialog = new ElectricalSettingsDialog();
        sysquePopupConfig = {} as SysquePopupConfig;
    });

    it('should create an instance of CreateSystemComponent', () => {
        electricalSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.component).toEqual(ElectricalSettingsComponent);
    });

    it('should set the correct data for CreateSystem', () => {
        electricalSettingsDialog.create(sysquePopupConfig);
        const systemOptions = sysquePopupConfig.data as ElectricalSettingsInfo;
        expect(systemOptions.firstSlideName).toEqual('Keyboard Shortcuts');
        expect(systemOptions.secondSlideName).toEqual('Preferences');
        expect(systemOptions.applyName).toEqual('Apply');
        expect(systemOptions.restoreName).toEqual('Restore defaults');
    });

    it('should set the correct properties for SysquePopupConfig', () => {
        electricalSettingsDialog.create(sysquePopupConfig);
        expect(sysquePopupConfig.dragEnabled).toEqual(true);
        expect(sysquePopupConfig.visible).toEqual(true);
        expect(sysquePopupConfig.width).toEqual(770);
        expect(sysquePopupConfig.height).toEqual(650);
        expect(sysquePopupConfig.componentTitle).toEqual('SysQue Settings');
        expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
        expect(sysquePopupConfig.showCloseButton).toEqual(true);
    });
});