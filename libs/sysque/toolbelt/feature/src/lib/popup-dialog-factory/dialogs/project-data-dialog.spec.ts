/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ProjectDataComponent } from '../../components/add-family-information/project-data/project-data-component';
import { ProjectDataDialog } from './project-data-dialog';

describe('ProjectDataDialog', () => {
  let projectDataDialog: ProjectDataDialog;
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    projectDataDialog = new ProjectDataDialog();
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should set the component to ProjectDataComponent', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component).toBe(ProjectDataComponent);
  });

  it('should set width to 600', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.width).toBe(600);
  });

  it('should set height to 590', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.height).toBe(570);
  });

  it('should set componentTitle to "Project Data"', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.componentTitle).toBe('Project Data');
  });
});
