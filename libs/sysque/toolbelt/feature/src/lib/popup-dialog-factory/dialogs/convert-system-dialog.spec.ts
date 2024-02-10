import { CovertSystemDialog } from './convert-system-dialog';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ConvertOptionsComponent } from '../../components/workspace/convert-options/convert-options.component';
import { ConvertOptions } from '../../models/convert-options-info';

describe('CovertSystemDialog', () => {
  it('should create an instance', () => {
    expect(new CovertSystemDialog()).toBeTruthy();
  });
});

describe('CovertSystemDialog', () => {
  let covertSystemDialog: CovertSystemDialog;

  beforeEach(() => {
    covertSystemDialog = new CovertSystemDialog();
  });

  it('should create an instance', () => {
    expect(covertSystemDialog).toBeTruthy();
  });

  describe('create', () => {
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
      sysquePopupConfig = new SysquePopupConfig();
    });

    it('should set the component to ConvertOptionsComponent', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.component).toBe(ConvertOptionsComponent);
    });

    it('should set the system name to "My Convert System"', () => {
      covertSystemDialog.create(sysquePopupConfig);
      const convertOptions = sysquePopupConfig.data as ConvertOptions;
      expect(convertOptions.systemName).toBe('My Convert System');
    });

    it('should set the data property of sysquePopupConfig to an instance of ConvertOptions', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.data).toBeInstanceOf(ConvertOptions);
    });

    it('should set the data property of the component to the data property of sysquePopupConfig', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.component.data).toBe(sysquePopupConfig.data);
    });

    it('should set dragEnabled to true', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.dragEnabled).toBe(true);
    });

    it('should set visible to true', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.visible).toBe(true);
    });

    it('should set width to 650', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.width).toBe(650);
    });

    it('should set height to 585', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.height).toBe(585);
    });

    it('should set componentTitle to "Convert System"', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.componentTitle).toBe('Convert System');
    });

    it('should set hideOnOutsideClick to false', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.hideOnOutsideClick).toBe(false);
    });

    it('should set showCloseButton to true', () => {
      covertSystemDialog.create(sysquePopupConfig);
      expect(sysquePopupConfig.showCloseButton).toBe(true);
    });
  });
});