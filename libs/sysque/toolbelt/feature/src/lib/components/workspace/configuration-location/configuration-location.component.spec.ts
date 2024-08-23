/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import {
  ConfigurationLocationApplyReturnCodes,
  ConfigurationLocationPathPicker,
  ConfigurationLocationReturnCodes,
} from '../../../models/configuration-location-return-codes';
import { of, Subject } from 'rxjs';
import { CONFIGURATION_LOCATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SysQueStateService } from '../../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { GlobalConstants } from '../../../constants/global-constants';

describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;
  let sysqueStateService: jest.Mocked<SysQueStateService>;
  let acrylicSurfaceService: { hide: jest.Mock };
  const mockConfigurationLocationFacade = {
    folderSelection: jest.fn(),
    getFolderPath: jest.fn().mockReturnValue(
      of({
        path: 'mocked/path',
        isLinkedProject: true,
      })
    ),
    verifyDirectory: jest.fn(),
    windowResize: jest.fn(),
    closeWindow: jest.fn(),
    updateLocalStorage: jest.fn(),
    getDockedState: jest.fn(),
    revertConfigurationLocation: jest.fn().mockReturnValue(of('test')),
    applyNewConfigurationLocation: jest.fn().mockReturnValue(of('')),
    getNewFolderPath: jest.fn(),
    setTetheredConfiguration: jest.fn(),
  };

  beforeEach(async () => {
    acrylicSurfaceService = {
      hide: jest.fn()
    };

    const sysqueStateServiceMock = {
      setElectricalState: jest.fn(),
      electricalState$: of('mockState')
    };

    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [CommonModule, FormsModule, MockModule(DxButtonModule), SysqueFrameModule, SysqueAlertModule],
        providers: [
            { provide: CONFIGURATION_LOCATION_FACADE_TOKEN, useValue: mockConfigurationLocationFacade },
            { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
            { provide: SysQueStateService, useValue: sysqueStateServiceMock }
        ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    sysqueStateService = TestBed.inject(SysQueStateService) as jest.Mocked<SysQueStateService>;
    fixture = TestBed.createComponent(ConfigurationLocationComponent);
    component = fixture.componentInstance;
    component.data = new ConfigurationLocationInfo();
    fixture.detectChanges();
    jest.clearAllMocks();
    component.folderName = '';
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should update localStorage and close window when shouldShowMessageLinkedProject is true', () => {
    component.shouldShowMessageLinkedProject = true;
    const closeWindowSpy = jest.spyOn(mockConfigurationLocationFacade, 'closeWindow').mockReturnValue(true);
    const closeSpy = jest.spyOn(component.close, 'emit');
    const updateStorage = jest.spyOn(mockConfigurationLocationFacade, 'updateLocalStorage');
    const acrylicSurfaceServiceSpy = jest.spyOn(acrylicSurfaceService, 'hide');

    component.closeWindow();

    expect(updateStorage).toHaveBeenCalledWith(GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE, true);
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(closeSpy).toHaveBeenCalled();
    expect(acrylicSurfaceServiceSpy).toHaveBeenCalled();
  });

  it('should only close window when shouldShowMessageLinkedProject is false', () => {
    component.shouldShowMessageLinkedProject = false;
    const updateStorage = jest.spyOn(mockConfigurationLocationFacade, 'updateLocalStorage');
    const acrylicSurfaceServiceSpy = jest.spyOn(acrylicSurfaceService, 'hide');
    const closeWindowSpy = jest.spyOn(mockConfigurationLocationFacade, 'closeWindow').mockReturnValue(true);
    const closeSpy = jest.spyOn(component.close, 'emit');

    component.closeWindow();

    expect(updateStorage).not.toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(closeSpy).toHaveBeenCalled();
    expect(acrylicSurfaceServiceSpy).toHaveBeenCalled();
  });

  it('should not emit close or hide acrylic surface when closeWindow returns false', () => {
    component.shouldShowMessageLinkedProject = true;
    const updateStorage = jest.spyOn(mockConfigurationLocationFacade, 'updateLocalStorage');
    const acrylicSurfaceServiceSpy = jest.spyOn(acrylicSurfaceService, 'hide');
    const closeWindowSpy = jest.spyOn(mockConfigurationLocationFacade, 'closeWindow').mockReturnValue(false);
    const closeSpy = jest.spyOn(component.close, 'emit');

    component.closeWindow();

    expect(updateStorage).toHaveBeenCalledWith(GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE, true);
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(closeSpy).not.toHaveBeenCalled();
    expect(acrylicSurfaceServiceSpy).not.toHaveBeenCalled();
  });

  it('should get folder path from configurationLocationFacade on initialization', () => {
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'getFolderPath');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should set linkProject to true and call setTetheredConfiguration when isChecked is true', () => {
    const folderName = 'test/folder';
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'setTetheredConfiguration');
    component.folderName = folderName;

    component.linkConfigurationToProject(true);

    expect(component.linkProject).toBe(true);
    expect(spy).toHaveBeenCalledWith(folderName);
  });

  it('should set linkProject to false and not call setTetheredConfiguration when isChecked is false', () => {
    const spy = jest.spyOn(mockConfigurationLocationFacade, 'setTetheredConfiguration');
    component.linkConfigurationToProject(false);

    expect(component.linkProject).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call getFolderPath and update folderName and linkProject', (done) => {
    const mockResponse = { path: 'test/path', isLinkedProject: true };
    jest.spyOn(mockConfigurationLocationFacade, 'getFolderPath').mockReturnValue(of(mockResponse));

    component.ngOnInit();

    setTimeout(() => {
      expect(component.folderName).toEqual(mockResponse.path);
      expect(component.linkProject).toEqual(mockResponse.isLinkedProject);
      done();
    });
  });

  it('should set initial electrical state and subscribe to electricalState$', (done) => {
    const mockDockedState = new SysqueElectricalState();
    mockConfigurationLocationFacade.getDockedState.mockReturnValue(mockDockedState);
    sysqueStateService.electricalState$ = of(mockDockedState);

    component.ngOnInit();

    setTimeout(() => {
      expect(sysqueStateService.setElectricalState).toHaveBeenCalledWith(mockDockedState);
      expect(component.dockedState).toEqual(mockDockedState);
      done();
    });
  });

  it('should show the alert message when showAlert is called', () => {
    const windowResize = jest.spyOn(mockConfigurationLocationFacade, 'windowResize');
    const message = "Specified path doesn't contain configuration files. Please select another path.";
    component.showAlert(message, AlertType.WarningNextLine);
    expect(windowResize).toHaveBeenCalledWith(350);
    expect(component.warningMessage).toBe(message);
  });

  it('should hide the alert message when hideAlert is called', () => {
    const windowResize = jest.spyOn(mockConfigurationLocationFacade, 'windowResize');
    component.onDismissClick();
    expect(windowResize).toHaveBeenCalledWith(300);
    expect(component.showOrNotShow).toBe(false);
    expect(component.warningMessage).toBe('');
  });

  it('should revert the value of the path input element to the default location', () => {
    const folderName = 'test';
    const spy = jest
      .spyOn(mockConfigurationLocationFacade, 'revertConfigurationLocation')
      .mockReturnValue(of(folderName));
    component.onRevertClick();
    expect(component.linkProject).toBeFalsy();
    expect(spy).toHaveBeenCalled();
    expect(component.folderName).toEqual(folderName);
  });

  it('should not found the directory', (done) => {
    const response: ConfigurationLocationPathPicker = {
      path: '',
      returnCode: ConfigurationLocationReturnCodes.DirectoryNotFound
    }
    jest.spyOn(mockConfigurationLocationFacade, 'getNewFolderPath').mockReturnValue({
      pipe: () => ({
        subscribe: (callback) => {
          callback(response);
          expect(component.showAlert).toHaveBeenCalledWith('Directory does not exist.', AlertType.Warning);
          done();
        },
      }),
    });

    jest.spyOn(component, 'showAlert');
    component.onFileSelected();
  });

  it('should not have the permission in the directory', (done) => {
    const response: ConfigurationLocationPathPicker = {
      path: '',
      returnCode: ConfigurationLocationReturnCodes.DirectoryNoPermission
    }
    jest.spyOn(mockConfigurationLocationFacade, 'getNewFolderPath').mockReturnValue({
      pipe: () => ({
        subscribe: (callback) => {
          callback(response);
          expect(component.showAlert).toHaveBeenCalledWith(
            'Directory requires administrative privileges',
            AlertType.Warning
          );
          done();
        },
      }),
    });

    jest.spyOn(component, 'showAlert');
    component.onFileSelected();
  });

  it('should update folderName on success with non-empty path', (done) => {
    const testPath = 'valid/path';
    const response: ConfigurationLocationPathPicker = {
      path: testPath,
      returnCode: ConfigurationLocationReturnCodes.Success
    }
    jest.spyOn(mockConfigurationLocationFacade, 'getNewFolderPath').mockReturnValue({
      pipe: () => ({
        subscribe: (callback) => {
          callback(response);
          expect(component.folderName).toEqual(testPath);
          done();
        },
      }),
    });

    component.onFileSelected();
  });

  it('should show alert when directory does not exist', () => {
    component.folderName = 'testFolder';
    jest
      .spyOn(mockConfigurationLocationFacade, 'verifyDirectory')
      .mockReturnValue(of(ConfigurationLocationReturnCodes.DirectoryNotFound));
    jest.spyOn(component, 'showAlert');

    component.onApplyClick();

    expect(mockConfigurationLocationFacade.verifyDirectory).toHaveBeenCalledWith('testFolder');
    expect(component.showAlert).toHaveBeenCalledWith('Directory does not exist.', AlertType.Warning);
  });

  it('should show alert when directory requires administrative privileges', () => {
    component.folderName = 'testFolder';
    jest
      .spyOn(mockConfigurationLocationFacade, 'verifyDirectory')
      .mockReturnValue(of(ConfigurationLocationReturnCodes.DirectoryNoPermission));
    jest.spyOn(component, 'showAlert');

    component.onApplyClick();

    expect(mockConfigurationLocationFacade.verifyDirectory).toHaveBeenCalledWith('testFolder');
    expect(component.showAlert).toHaveBeenCalledWith('Directory requires administrative privileges', AlertType.Warning);
  });

  it('should apply new configuration location when directory is verified', () => {
    component.folderName = 'testFolder';
    jest
      .spyOn(mockConfigurationLocationFacade, 'verifyDirectory')
      .mockReturnValue(of(ConfigurationLocationReturnCodes.Success));
    jest
      .spyOn(mockConfigurationLocationFacade, 'applyNewConfigurationLocation')
      .mockReturnValue(of({ item1: ConfigurationLocationApplyReturnCodes.SuccessLinkedProject, item2: 'newState' }));

    component.onApplyClick();

    expect(mockConfigurationLocationFacade.verifyDirectory).toHaveBeenCalledWith('testFolder');
    expect(mockConfigurationLocationFacade.applyNewConfigurationLocation).toHaveBeenCalledWith('testFolder', true);
  });
});
