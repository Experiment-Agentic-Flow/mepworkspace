/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ProjectDataComponent } from '../../components/add-family-information/project-data/project-data-component'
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

  it('should set the data to an empty array', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.data).toEqual([]);
  });

  it('should set the component data to the sysquePopupConfig data', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.component.data).toBe(sysquePopupConfig.data);
  });

  it('should set dragEnabled to true', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toBe(true);
  });

  it('should set visible to true', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.visible).toBe(true);
  });

  it('should set width to 700', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.width).toBe(700);
  });

  it('should set height to 760', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.height).toBe(760);
  });

  it('should set componentTitle to "Project Data"', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.componentTitle).toBe('Project Data');
  });

  it('should set hideOnOutsideClick to true', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.hideOnOutsideClick).toBe(true);
  });

  it('should set showCloseButton to true', () => {
    projectDataDialog.create(sysquePopupConfig);
    expect(sysquePopupConfig.showCloseButton).toBe(true);
  });
});
