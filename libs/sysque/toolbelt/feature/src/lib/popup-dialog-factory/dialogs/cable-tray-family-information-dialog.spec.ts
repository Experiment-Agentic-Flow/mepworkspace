/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CableTrayFamilyInformation } from "../../components/add-family-information/cable-tray-family-information/cable-tray-family-information.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { CableTrayFamilyInformationDialog } from "./cable-tray-family-information-dialog";

describe('AddFamilyInformationDialog', () => {
    let dialog: CableTrayFamilyInformationDialog;
    let config: SysquePopupConfig;
  
    beforeEach(() => {
      dialog = new CableTrayFamilyInformationDialog();
      config = new SysquePopupConfig();
    });
  
    it('should create', () => {
      expect(dialog).toBeTruthy();
    });
  
    describe('create', () => {
      beforeEach(() => {
        dialog.create(config);
      });
  
      it('should set component to AddFamilyInformation', () => {
        expect(config.component).toBe(CableTrayFamilyInformation);
      });
  
      it('should set dragEnabled to true', () => {
        expect(config.dragEnabled).toBe(true);
      });
  
      it('should set visible to true', () => {
        expect(config.visible).toBe(true);
      });
  
      it('should set width to 1080', () => {
        expect(config.width).toBe(1080);
      });
  
      it('should set height to 915', () => {
        expect(config.height).toBe(915);
      });
  
      it('should set componentTitle to an empty string', () => {
        expect(config.componentTitle).toBe('');
      });
  
      it('should set hideOnOutsideClick to false', () => {
        expect(config.hideOnOutsideClick).toBe(false);
      });
  
      it('should set showCloseButton to true', () => {
        expect(config.showCloseButton).toBe(true);
      });
    });
  });