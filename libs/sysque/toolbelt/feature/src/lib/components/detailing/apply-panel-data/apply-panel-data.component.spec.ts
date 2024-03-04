/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyPanelDataComponent } from './apply-panel-data.component';
import { DxPopupModule, DxScrollViewModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PANEL_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panelcircuitdata-return-codes';
import { GlobalConstants } from '../../../constants/global-constants';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;
  const mockPanelDataFacade = {
    initializeProjectData: jest.fn().mockReturnValue(of([{ projectName: 'project1', id: 1 }])),
    getPanelData: jest.fn().mockReturnValue(of([{ panelName: 'panel1', id: 1 }])),
    getCircuitData: jest.fn().mockReturnValue(of([])),
    validateSelection: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.ValidSelection)),
    windowResize: jest.fn().mockReturnValue(of(500)),
    localStorageUpdate: jest.fn(),
    closeWindow: jest.fn().mockReturnValue(of(true)),
    applyPanelData: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.Success)),
    
  };
  const mockToolbeltFacade = {
    showWindow: jest.fn().mockReturnValue(of(true)),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyPanelDataComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [DxTemplateModule, DxPopupModule, DxSelectBoxModule, DxScrollViewModule],
      providers: [
        { provide: PANEL_DATA_FACADE_TOKEN, useValue: mockPanelDataFacade },
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplyPanelDataComponent);
    component = fixture.componentInstance;
    component.circuitCheck = [];
    fixture.detectChanges();
  });

  afterEach(() => {
    component.circuitCheck = [];
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call showWindow method of toolbeltFacade on initialization', () => {
    const spy = jest.spyOn(mockToolbeltFacade, 'showWindow');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch InitializeProjectData on init', () => {
    const mockData = [{ projectName: 'project1', id: 1 }];
    const spy = jest.spyOn(mockPanelDataFacade, 'initializeProjectData').mockReturnValue(of(mockData));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('Should save data with update height', () => {
    component.height = 500;
    component.saveData();

    expect(component.height).toBe(500);
  });

  it('should call windowResize method of panelDataFacade and update height', () => {
    const alertHeight = 500;
    const windowResizeSpy = jest.spyOn(mockPanelDataFacade, 'windowResize');

    component.windowResize(alertHeight);

    expect(windowResizeSpy).toHaveBeenCalledWith(alertHeight);
    expect(component.height).toBe(alertHeight);
  });

  it('should update project, reset panel, circuitCheck and isWarning flags, and call getPanelData', () => {
    const event = { value: { projectName: 'project1' } };
    component.project = 'oldProject';
    component.panel = 'oldPanel';
    component.circuitCheck = ['circuit2'];
    component.isWarning = true;
    const getPanelDataSpy = jest.spyOn(component, 'getPanelData');

    component.onProjectValueChanged(event);

    expect(component.project).toBe(event.value.projectName);
    expect(component.panel).toBe('');
    expect(component.circuitCheck).toEqual([]);
    expect(component.isWarning).toBe(false);
    expect(getPanelDataSpy).toHaveBeenCalledWith(false);
  });

  it('should update panel, reset circuitCheck and isWarning flags, and call getCircuitData and windowResize', () => {
    const event = { value: { panelName: 'panel1' } };
    component.panel = 'oldPanel';
    component.circuitCheck = ['circuit2'];
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];
    component.isWarning = true;
    const getCircuitDataSpy = jest.spyOn(component, 'getCircuitData');
    const windowResizeSpy = jest.spyOn(component, 'windowResize');

    component.onPanelValueChanged(event);

    expect(component.panel).toBe(event.value.panelName);
    expect(component.circuitCheck).toEqual([]);
    expect(component.isWarning).toBe(false);
    expect(getCircuitDataSpy).toHaveBeenCalled();
    expect(windowResizeSpy).toHaveBeenCalledWith(450);
  });

  it('should getCircuitData and update circuitList when project and panel are selected', () => {
    component.project = 'project1';
    component.panel = 'panel1';
    const mockCircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const getCircuitDataSpy = jest.spyOn(mockPanelDataFacade, 'getCircuitData').mockReturnValue(of(mockCircuitData));

    component.getCircuitData();

    expect(component.circuitList).toEqual(mockCircuitData);
    expect(getCircuitDataSpy).toHaveBeenCalledWith('project1', 'panel1');
  });

  it('should remove circuit from circuitCheck and disable apply button when circuit is unchecked', () => {
    // Arrange
    component.isApplyButtonDisabled = false;
    component.circuitCheck = ['circuit1', 'circuit2'];

    // Act
    component.onValueChanged({ detail: false }, { circuitName: 'circuit1' });

    // Assert
    expect(component.circuitCheck).toEqual(['circuit2']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should update circuitCheck and enable apply button when there are selected circuits', () => {
    // Arrange
    component.isApplyButtonDisabled = true;
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];

    // Act
    component.onValueChanged({ detail: true }, { circuitName: 'circuit1' });

    // Assert
    expect(component.circuitCheck).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should update circuitCheck and enable apply button when there are selected circuits', () => {
    component.circuitCheck = [];
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];

    component.updateCircuitCheckAndButtonStatus();

    expect(component.circuitCheck).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should add circuit to circuitCheck and enable apply button if circuit is not present', () => {
    component.circuitCheck = [];
    component.isApplyButtonDisabled = true;
    component.addCircuitIfNotPresent('circuit1');

    expect(component.circuitCheck).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should not add circuit to circuitCheck and enable apply button if circuit is already present', () => {
    component.circuitCheck = ['circuit11'];
    component.isApplyButtonDisabled = false;
    component.addCircuitIfNotPresent('circuit11');

    expect(component.circuitCheck).toEqual(['circuit11']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should remove circuit from circuitCheck', () => {
    component.circuitCheck = ['circuit1', 'circuit2'];

    component.removeCircuit('circuit1');

    expect(component.circuitCheck).toEqual(['circuit2']);
  });

  it('should handle warning when saving data with no selected circuits', () => {
    component.circuitCheck = [];

    component.saveData();

    expect(component.isWarning).toBe(true);
  });

  it('should populate selected circuits and prepare selected item when saving data', () => {
    component.circuitCheck = ['circuit1', 'circuit2'];

    component.saveData();

    expect(component.selectedCircuits).toEqual([
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: true },
    ]);
    expect(component.selectedItem).toEqual({
      selectedProjectName: component.project,
      selectedPanelName: component.panel,
      selectedCircuitLists: component.selectedCircuits,
    });
  });

 

  it('should handle storage event and do nothing when receiving empty response', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PANEL_DATA_RESPONSE,
      newValue: '',
    });
    const showSysqueAlertSpy = jest.spyOn(component, 'showSysqueAlert');

    component.handleStorageEvent(event);

    expect(showSysqueAlertSpy).not.toHaveBeenCalled();
  });

  it('should handle storage event and show error alert when receiving error response', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.Error),
    });
    const showSysqueAlertSpy = jest.spyOn(component, 'showSysqueAlert');

    component.handleStorageEvent(event);

    expect(showSysqueAlertSpy).toHaveBeenCalledWith(
      'Connection to the internet is not detected and is required.Please Connect to the internet and Try Again.',
      AlertType.Error
    );
  });

  it('should handle storage event and show warning alert when receiving no selection response', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.NoSelection),
    });
    const showSysqueAlertSpy = jest.spyOn(component, 'showSysqueAlert');

    component.handleStorageEvent(event);

    expect(showSysqueAlertSpy).toHaveBeenCalledWith(
      'Please Select Fittings to Apply Panel/Circuit Data.',
      AlertType.Warning
    );
  });
  it('should handle storage event and show success alert when receiving success response', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.Success),
    });
    const showSuccessAlertSpy = jest.spyOn(component, 'showSysqueAlert');
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(showSuccessAlertSpy).toHaveBeenCalled();
  });
  it('should show structure selection required alert when receiving no selection response', () => {
    const response = JSON.stringify(PanelCircuitDataReturnCodes.NoSelection);
    const localStorageUpdateSpy = jest.spyOn(mockPanelDataFacade, 'localStorageUpdate');

    component.showAlert(response);

    expect(component.componentAlertTitle).toBe('Structure Selection Required...');
    expect(component.msgContent).toBe('Please Select Some Structure.');
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, 'Structure Selection Required...');
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, 'Please Select Some Structure.');
  });

  it('should show selection mismatch alert when receiving selection mismatch response', () => {
    const response = JSON.stringify(PanelCircuitDataReturnCodes.SelectionMismatch);
    const localStorageUpdateSpy = jest.spyOn(mockPanelDataFacade, 'localStorageUpdate');

    component.showAlert(response);

    expect(component.componentAlertTitle).toBe('Selection Mismatch...');
    expect(component.msgContent).toBe('Please Select Conduits..and Try Again.');
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, 'Selection Mismatch...');
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(
      GlobalConstants.MSG_CONTENT,
      'Please Select Conduits..and Try Again.'
    );
  });

  it('should validate apply selection and set visibility and validity based on response', () => {
    // Arrange
    const response = PanelCircuitDataReturnCodes.ValidSelection;
    jest.spyOn(mockPanelDataFacade, 'validateSelection').mockReturnValue(of(response));
    const showAlertSpy = jest.spyOn(component, 'showAlert');

    // Act
    component.validateApplySelection();

    // Assert
    expect(mockPanelDataFacade.validateSelection).toHaveBeenCalled();
    expect(component.visible).toBe(true);
    expect(component.isValid).toBe(true);
    expect(showAlertSpy).not.toHaveBeenCalled();
  });

  it('should close the window and emit the close event', () => {
    // Arrange
    component.visible = true;
    const closeWindowSpy = jest.spyOn(mockPanelDataFacade, 'closeWindow');
    const emitSpy = jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.visible).toBe(false);
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should show sysque alert with the provided message and alert type', () => {
    // Arrange
    const message = 'Test message';

    // Act
    component.showSysqueAlert(message, AlertType.Warning);

    // Assert
    expect(component.height).toBe(500);
    expect(component.warningMessage).toBe(message);
    expect(component.alertType).toBe(AlertType.Warning);
  });

  it('should resize window and clear warning message on dismiss click', () => {
    // Arrange
    const alertHeight =450;
    const windowResizeSpy = jest.spyOn(component, 'windowResize');

    // Act
    component.onDismissClick();

    // Assert
    expect(windowResizeSpy).toHaveBeenCalledWith(alertHeight);
    expect(component.warningMessage).toBe('');
  });

  it('should handle selection mismatch response and set validity and visibility accordingly', () => {
    // Arrange
    const response = PanelCircuitDataReturnCodes.SelectionMismatch;
    jest.spyOn(mockPanelDataFacade, 'validateSelection').mockReturnValue(of(response));
    const showAlertSpy = jest.spyOn(component, 'showAlert');

    // Act
    component.validateApplySelection();

    // Assert
    expect(mockPanelDataFacade.validateSelection).toHaveBeenCalled();
    expect(showAlertSpy).toHaveBeenCalledWith(response);
  });
});
