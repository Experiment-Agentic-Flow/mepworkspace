import { AddFamilyInformationWithDiagram } from "../../components/add-family-information-with-diagram/add-family-information-with-diagram.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { AddFamilyInformationWithDiagramDialog } from "./add-family-information-with-diagram-dialog";

describe('AddFamilyInformationForImageDialog', () => {
    let dialog: AddFamilyInformationWithDiagramDialog;
    let config: SysquePopupConfig;
  
    beforeEach(() => {
      dialog = new AddFamilyInformationWithDiagramDialog();
      config = new SysquePopupConfig();
    });
  
    it('should create', () => {
      expect(dialog).toBeTruthy();
    });
  
    describe('create', () => {
      beforeEach(() => {
        dialog.create(config);
      });
  
      it('should set component to AddFamilyInformationForImage', () => {
        expect(config.component).toBe(AddFamilyInformationWithDiagram);
      });
  
      it('should set dragEnabled to true', () => {
        expect(config.dragEnabled).toBe(true);
      });
  
      it('should set visible to true', () => {
        expect(config.visible).toBe(true);
      });
  
      it('should set width to 1210', () => {
        expect(config.width).toBe(1210);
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