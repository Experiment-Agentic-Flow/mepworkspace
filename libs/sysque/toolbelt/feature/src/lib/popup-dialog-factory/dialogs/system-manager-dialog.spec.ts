import { AddFamilyInformation } from "../../components/add-family-information/add-family-information.component";
import { SystemManagerComponent } from "../../components/system-manager/system-manager.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { SystemManagerDialog } from "./system-manager-dialog";

describe('AddFamilyInformationDialog', () => {
    let dialog: SystemManagerDialog;
    let config: SysquePopupConfig;
  
    beforeEach(() => {
      dialog = new SystemManagerDialog();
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
        expect(config.component).toBe(SystemManagerComponent);
      });
  
      it('should set dragEnabled to true', () => {
        expect(config.dragEnabled).toBe(true);
      });
  
      it('should set visible to true', () => {
        expect(config.visible).toBe(true);
      });
  
      it('should set width to 875', () => {
        expect(config.width).toBe(875);
      });
  
      it('should set height to 895', () => {
        expect(config.height).toBe(895);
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