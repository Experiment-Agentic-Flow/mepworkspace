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


describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;
  const mockConfigurationLocationFacade = {
    showWindow: jest.fn(),
    folderSelection: jest.fn(),
    setFolderPath: jest.fn(),
    getFolderPath: jest.fn(),
    windowResize: jest.fn(),
    updateSystemInfo: jest.fn(),
    closeWindow: jest.fn(),
    getLocalStorage: jest.fn(),
    updateLocalStorage: jest.fn()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule, SysQueSharedUiModule],
      providers: [
        { provide: CONFIGURATION_LOCATION_FACADE_TOKEN, useValue: mockConfigurationLocationFacade },
      ]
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
    component.dockedState.selectedSystem = 'Test selected system';
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call showWindow method of toolbeltFacade on initialization', () => {
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'showWindow');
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
    const message = "Specified path doesn't contain configuration files. Please select another path.";
    component.showAlert(message, AlertType.WarningNextLine);
    expect(windowResize).toHaveBeenCalledWith(330);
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
    expect(component.folderChange).toBe('path/to/default-location.xml');
    expect(component.revertButtonClicked).toBeTruthy();
    expect(component.isDisabledPath).toBeTruthy();
    expect(component.isDisabledButton).toBeTruthy();
  });

  it('should set visible to false and send request to close the window', () => {
    const windowClose = jest.spyOn(mockConfigurationLocationFacade, 'closeWindow');
    const fixture = TestBed.createComponent(ConfigurationLocationComponent);
    const component = fixture.componentInstance;
    component.closeWindow();
    expect(windowClose).toHaveBeenCalled();
  });

  it('should call configurationLocationFacade methods with correct parameters and set properties to correct values when revertButtonClicked is true', () => {
    component.defaultLocation = 'Test default location';
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'setFolderPath');
    component.revertButtonClicked = true;
    const spyUpdateDock = jest.spyOn(component, 'updateDockState');
    const spyCloseWindow = jest.spyOn(component, 'closeWindow');
    component.onApplyClick();

    expect(spy).toHaveBeenCalled();
    expect(spyUpdateDock).toHaveBeenCalled();
    expect(spyCloseWindow).toHaveBeenCalled();
    expect(component.folderName).toBe(component.defaultLocation);
  });

  it('should call configurationLocationFacade methods with correct parameters and set properties to correct values when revertButtonClicked is false', () => {
    component.folderChange = 'Test folder change';
    component.revertButtonClicked = false;
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'setFolderPath');
    const spyUpdateDock = jest.spyOn(component, 'updateDockState');
    const spyCloseWindow = jest.spyOn(component, 'closeWindow');
    component.onApplyClick();

    expect(spy).toHaveBeenCalled();
    expect(spyUpdateDock).toHaveBeenCalled();
    expect(spyCloseWindow).toHaveBeenCalled();
    expect(component.folderName).toBe(component.folderChange);
  });

  it('should not found the XML file', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.XmlFileNotFound
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("Specified path doesn't contain configuration files. Please select another path.", AlertType.Warning);
  });

  it('should not found the directory', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.DirectoryNotFound
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("Directory does not exist.", AlertType.Warning);
  });

  it('should not have the permission in the directory', () => {
    const response = of({
      folderPath: '',
      statusCode: ConfigurationLocationReturnCodes.DirectoryNoPermission
    })

    jest.spyOn(mockConfigurationLocationFacade, "folderSelection").mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("Directory requires administrative privileges", AlertType.Warning);
  });

  it('should make the buttons enabled', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success
    });
    jest.spyOn(mockConfigurationLocationFacade, 'folderSelection').mockReturnValue(response);
    component.onFileSelected();
    expect(component.isDisabledPath).toBeFalsy()
    expect(component.isDisabledButton).toBeTruthy();
  });

  it('should disable the button if folder change is the same as default location', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success
    });
    component.defaultLocation = 'test';
    component.folderChange = 'test';
    jest.spyOn(mockConfigurationLocationFacade, 'folderSelection').mockReturnValue(response);
    component.onFileSelected();
    expect(component.isDisabledPath).toBeFalsy()
    expect(component.isDisabledButton).toBeTruthy();
  });

  it('should update dock state', () => {
    const newSystems = 'New systems';
    const result = jest.spyOn(mockConfigurationLocationFacade, 'getLocalStorage').mockReturnValue(newSystems);
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'updateLocalStorage');
    const systemSpy = jest.spyOn(mockConfigurationLocationFacade, 'updateSystemInfo');
    component.updateDockState();
    expect(component.dockedState.selectedSystem).toBe('');
    expect(result).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
    expect(systemSpy).toHaveBeenCalled();
  });
});