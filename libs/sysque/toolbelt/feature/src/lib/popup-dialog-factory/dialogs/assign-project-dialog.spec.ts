/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AssignProjectDialog } from './assign-project-dialog';
import { AssignProjectParameterValuesComponent } from '../../components/assign-project-parameter-values/assign-project-parameter-values.component';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

describe('AssignProjectDialog', () => {
  let assignProjectDialog: AssignProjectDialog;

  beforeEach(() => {
    assignProjectDialog = new AssignProjectDialog();
  });

  it('should create a dialog with the correct component and configuration', () => {
    const sysquePopupConfig: SysquePopupConfig = {
        component: null,
        data: null,
        height: 580,
        width: 520,
        componentTitle: 'Assign Project Parameter Values',
        visible: false,
        applicationTitle: '',
        dragEnabled: false,
        hideOnOutsideClick: false,
        showCloseButton: false
    };

    assignProjectDialog.create(sysquePopupConfig);

    expect(sysquePopupConfig.component).toBe(AssignProjectParameterValuesComponent);
    expect(sysquePopupConfig.data).toBeNull();
    expect(sysquePopupConfig.height).toBe(585);
    expect(sysquePopupConfig.width).toBe(520);
    expect(sysquePopupConfig.componentTitle).toBe('Assign Project Parameter Values');
  });
});