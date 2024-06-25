/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { SysqueGaugeComponent } from '../../components/workspace/sysque-gauge/sysque-gauge-component';
import { SysQueGaugeDialog } from './sysque-gauge-dialog';

describe('SysQueGaugeDialog', () => {
  let sysQueGaugeDialog: SysQueGaugeDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    sysQueGaugeDialog = new SysQueGaugeDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should set the component to SysqueGaugeComponent', () => {
    sysQueGaugeDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toBe(SysqueGaugeComponent);
  });

  it('should set width to 290', () => {
    sysQueGaugeDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.width).toBe(290);
  });

  it('should set height to 450', () => {
    sysQueGaugeDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.height).toBe(450);
  });

  it('should set componentTitle to "Rotational Insertion"', () => {
    sysQueGaugeDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.componentTitle).toBe('Rotational Insertion');
  });
});
