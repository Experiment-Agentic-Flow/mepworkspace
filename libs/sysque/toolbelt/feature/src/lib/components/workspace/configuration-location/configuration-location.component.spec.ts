/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { of } from 'rxjs';
import { CONFIGURATION_LOCATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';


describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;
  const mockConfigurationLocationFacade = {
    folderSelection: jest.fn(),
    setFolderPath: jest.fn(),
    getFolderPath: jest.fn(),
    windowResize: jest.fn(),
    updateSystemInfo: jest.fn(),
    closeWindow: jest.fn()
  };

  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule, SysQueSharedUiModule],
      providers: [
        { provide: CONFIGURATION_LOCATION_FACADE_TOKEN, useValue: mockConfigurationLocationFacade },
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationLocationComponent);
    component = fixture.componentInstance;
    component.data = new ConfigurationLocationInfo();
    fixture.detectChanges();
    jest.clearAllMocks();
    component.folderChange = '';
    component.folderName = '';
    component.defaultLocation = '';
    component.isDisabledPath = true;
    component.isDisabledButton = true;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call showWindow method of toolbeltFacade on initialization', () => {
    const spy = jest.spyOn(mockToolbeltFacade, 'showWindow');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should get folder path from configurationLocationFacade on initialization', () => {
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'getFolderPath');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should set folderName to folderChange if folderChange is not empty on initialization', () => {
    jest.spyOn(mockConfigurationLocationFacade, 'getFolderPath').mockReturnValue('path/to/folder');
    component.folderChange = 'path/to/folder';
    component.defaultLocation = 'path/to/default-location';
    component.ngOnInit();
    expect(component.folderName).toBe('path/to/folder');
  });

  it('should set folderName to defaultLocation if folderChange is empty on initialization', () => {
    jest.spyOn(mockConfigurationLocationFacade, 'getFolderPath').mockReturnValue('');
    component.folderChange = '';
    component.defaultLocation = 'path/to/default-location';
    component.ngOnInit();
    expect(component.folderName).toBe('path/to/default-location');
  });

  it('should show the alert message when showAlert is called', () => {
    const windowResize = jest.spyOn(mockConfigurationLocationFacade, 'windowResize');
    const message = "<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.";
    component.showAlert(message, AlertType.WarningNextLine);
    expect(windowResize).toHaveBeenCalledWith(350);
    expect(component.warningMessage).toBe(message);
  });

  it('should hide the alert message when hideAlert is called', () => {
    const windowResize = jest.spyOn(mockConfigurationLocationFacade, 'windowResize');
    component.onDismissClick();
    expect(windowResize).toHaveBeenCalledWith(282);
    expect(component.height).toBe(component.nonAlertHeight);
    expect(component.showOrNotShow).toBe(false);
    expect(component.warningMessage).toBe('');
  });

  it('should revert the value of the path input element to the default location', () => {
    component.defaultLocation = 'path/to/default-location.xml';
    component.folderChange = '';
    component.onRevertClick();
    expect(component.folderName).toBe('path/to/default-location.xml');
  });

  it('should set visible to false and send request to close the window', () => {
    const windowClose = jest.spyOn(mockConfigurationLocationFacade, 'closeWindow');
    const fixture = TestBed.createComponent(ConfigurationLocationComponent);
    const component = fixture.componentInstance;
    component.closeWindow();
    expect(windowClose).toHaveBeenCalled();
  });

  it('should call changeFolderPath, update folderName and call closeWindow on onApplyClick', () => {
    const changeFolderPathSpy = jest.spyOn(mockConfigurationLocationFacade, 'updateSystemInfo');
    const closeWindowSpy = jest.spyOn(component, 'closeWindow');

    component.onApplyClick();

    expect(changeFolderPathSpy).toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
  });

  it('should not found the XML file', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.XmlFileNotFound
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.", AlertType.WarningNextLine);
  });

  it('should not found the directory', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.DirectoryNotFound
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Directory does not exist.", AlertType.Warning);
  });

  it('should not have the permission in the directory', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.DirectoryNoPermission
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Directory requires administrative privileges", AlertType.Warning);
  });

  it('should set the new folder path', () => {
    const setFolderPath = jest.spyOn(mockConfigurationLocationFacade, 'setFolderPath')
    component.onApplyClick();
    expect(setFolderPath).toHaveBeenCalled();
  });

  it('should make the buttons enabled', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success
    });
    jest.spyOn(mockConfigurationLocationFacade, 'folderSelection').mockReturnValue(response);
    component.onFileSelected();
    expect(component.isDisabledPath).toBe(false);
    expect(component.isDisabledButton).toBe(false);
  });
});