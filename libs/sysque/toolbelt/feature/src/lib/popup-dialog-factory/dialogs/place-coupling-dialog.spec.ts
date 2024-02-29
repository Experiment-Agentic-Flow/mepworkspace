import { CovertSystemDialog } from './convert-system-dialog';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ConvertOptionsComponent } from '../../components/workspace/convert-options/convert-options.component';
import { ConvertOptions } from '../../models/convert-options-info';
import { PlaceCouplingDialog } from './place-coupling-dialog';

describe('PlaceCouplingDialog', () => {
  it('should create an instance', () => {
    expect(new PlaceCouplingDialog()).toBeTruthy();
  });
});

describe('PlaceCouplingDialog', () => {
  let placeCouplingDialog: PlaceCouplingDialog;

  beforeEach(() => {
    placeCouplingDialog = new PlaceCouplingDialog();
  });

  it('should create an instance', () => {
    expect(placeCouplingDialog).toBeTruthy();
  });

  describe('create', () => {
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
      sysquePopupConfig = new SysquePopupConfig();
    });

    it('should set the component to ConvertOptionsComponent', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.component).toBe(ConvertOptionsComponent);
    });

    it('should set the system name to "MySystem"', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      const convertOptions = sysquePopupConfig.data as ConvertOptions;
      expect(convertOptions.systemName).toBe('MySystem');
    });

    it('should set the data property of sysquePopupConfig to an instance of ConvertOptions', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.data).toBeInstanceOf(ConvertOptions);
    });

    it('should set the data property of the component to the data property of sysquePopupConfig', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.component.data).toBe(sysquePopupConfig.data);
    });

    it('should set dragEnabled to true', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.dragEnabled).toBe(true);
    });

    it('should set visible to true', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.visible).toBe(true);
    });

    it('should set width to 650', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.width).toBe(650);
    });

    it('should set height to 520', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.height).toBe(520);
    });

    it('should set componentTitle to "Place Couplings"', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.componentTitle).toBe('Place Couplings');
    });

    it('should set hideOnOutsideClick to false', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.hideOnOutsideClick).toBe(false);
    });

    it('should set showCloseButton to true', () => {
      placeCouplingDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.showCloseButton).toBe(true);
    });
  });
});