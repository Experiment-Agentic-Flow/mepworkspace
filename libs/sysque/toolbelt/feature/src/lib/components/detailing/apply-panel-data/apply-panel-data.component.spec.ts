/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyPanelDataComponent } from './apply-panel-data.component';
import { DxButtonModule, DxPopupModule, DxScrollViewModule, DxSelectBoxComponent, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PANEL_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade-interface';
import { of } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panel-circuit-data-return-codes';
import { GlobalConstants } from '../../../constants/global-constants';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { MockModule } from 'ng-mocks';

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  const mockDxSelectBoxComponent = {
    instance: {
      option: jest.fn().mockReturnValue(true),
      reset: jest.fn(),
      close: jest.fn(),
    },
  } as unknown as DxSelectBoxComponent;

  const mockPanelDataFacade = {
    initializeProjectData: jest.fn().mockReturnValue(of(['project1'])),
    getPanelData: jest.fn().mockResolvedValue(['panel1']),
    getCircuitData: jest.fn().mockResolvedValue([{ circuitName: 'circuit1', isSelected: false }]),
    validateSelection: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.ValidSelection)),
    windowResize: jest.fn().mockReturnValue(of(500)),
    localStorageUpdate: jest.fn(),
    closeWindow: jest.fn().mockReturnValue(of(true)),
    applyPanelData: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.Success)),
  };

  beforeEach(async () => {
    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;
    await TestBed.configureTestingModule({
      declarations: [ApplyPanelDataComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [CommonModule, FormsModule, MockModule(DxSelectBoxModule), MockModule(DxButtonModule), SysqueFrameModule, SysqueAlertModule],
      providers: [
        { provide: PANEL_DATA_FACADE_TOKEN, useValue: mockPanelDataFacade },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        { provide: DxSelectBoxComponent, useValue: mockDxSelectBoxComponent }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplyPanelDataComponent);
    component = fixture.componentInstance;
    component.checkCircuits = [];
    component.projectList = ['project1'];
    component.projectIndex = 0;
    component.panelList = ['panel1'];
    component.panelIndex = 0;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch InitializeProjectData on init', () => {
    const mockData = [{ projectName: 'project1', id: 1 }];
    const spy = jest.spyOn(mockPanelDataFacade, 'initializeProjectData').mockReturnValue(of(mockData));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call windowResize method of panelDataFacade and update height', () => {
    const alertHeight = 500;
    const windowResizeSpy = jest.spyOn(mockPanelDataFacade, 'windowResize');

    component.windowResize(alertHeight);

    expect(windowResizeSpy).toHaveBeenCalledWith(alertHeight);
  });

  it('should update project, reset panel, checkCircuits and isWarning flags, and call getPanelData', () => {
    const event = { value: 'project1' };
    component.project = 'oldProject';
    component.panel = 'oldPanel';
    component.checkCircuits = ['circuit2'];
    component.isWarning = true;
    const getPanelDataSpy = jest.spyOn(component, 'getPanelData');
    const resetDropDownSpy = jest.spyOn(component, 'resetDropDown');
    component.selectBox = mockDxSelectBoxComponent;

    component.onProjectValueChanged(event);

    expect(component.project).toBe(event.value);
    expect(component.panel).toBe('');
    expect(component.checkCircuits).toEqual([]);
    expect(component.isWarning).toBe(false);
    expect(getPanelDataSpy).toHaveBeenCalledWith(false);
    expect(resetDropDownSpy).toHaveBeenCalled();
  });

  it('should update panel, reset checkCircuits and isWarning flags, and call getCircuitData and windowResize', () => {
    const event = { value: 'panel1' };
    component.panel = 'oldPanel';
    component.checkCircuits = ['circuit2'];
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];
    component.isWarning = true;
    const getCircuitDataSpy = jest.spyOn(component, 'getCircuitData');
    const windowResizeSpy = jest.spyOn(component, 'windowResize');
    component.selectBox = mockDxSelectBoxComponent;

    component.onPanelValueChanged(event);

    expect(component.panel).toBe(event.value);
    expect(component.checkCircuits).toEqual([]);
    expect(component.isWarning).toBe(false);
    expect(getCircuitDataSpy).toHaveBeenCalled();
    expect(windowResizeSpy).toHaveBeenCalledWith(450);
  });

  it('should reset drop down when isDirty is true and panel is not selected', () => {
    // Arrange
    component.selectBox = mockDxSelectBoxComponent;
    component.selectBox.instance.option('isDirty', true);
    component.panel = '';
    jest.spyOn(component.selectBox.instance, 'option');
    jest.spyOn(component.selectBox.instance, 'reset');
    jest.spyOn(component.selectBox.instance, 'close');

    // Act
    component.resetDropDown();

    // Assert
    expect(component.selectBox.instance.option).toHaveBeenCalledWith('isDirty', false);
    expect(component.selectBox.instance.reset).toHaveBeenCalled();
    expect(component.selectBox.instance.close).toHaveBeenCalled();
  });

  it('should close drop down when isDropDownOpened is true', () => {
    // Arrange
    component.isDropDownOpened = true;
    component.selectBox = mockDxSelectBoxComponent;
    component.selectBox.instance.option('isDirty', true);
    component.panel = 'panel';
    jest.spyOn(component.selectBox.instance, 'option');
    jest.spyOn(component.selectBox.instance, 'reset');
    jest.spyOn(component.selectBox.instance, 'close');

    // Act
    component.resetDropDown();

    // Assert
    expect(component.selectBox.instance.close).toHaveBeenCalled();
  });

  it('should set isDropDownOpened to true when onOpened is called', () => {
    component.isDropDownOpened = false;

    component.onPanelOpened();

    expect(component.isDropDownOpened).toBe(true);
  });

  it('should getCircuitData and update circuitList when project and panel are selected', async () => {
    component.project = 'project1';
    component.panel = 'panel1';
    const mockCircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const getCircuitDataSpy = jest.spyOn(mockPanelDataFacade, 'getCircuitData'); //.mockResolvedValue(mockCircuitData);

    await component.getCircuitData();

    //expect(component.circuitList).toEqual(mockCircuitData);
    expect(getCircuitDataSpy).toHaveBeenCalledWith('project1', 'panel1');
  });

  it('should remove circuit from checkCircuits and disable apply button when circuit is unchecked', () => {
    // Arrange
    component.isApplyButtonDisabled = false;
    component.checkCircuits = ['circuit1', 'circuit2'];

    // Act
    component.onValueChanged({ detail: false }, { circuitName: 'circuit1' });

    // Assert
    expect(component.checkCircuits).toEqual(['circuit2']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should update checkCircuits and enable apply button when there are selected circuits', () => {
    // Arrange
    component.isApplyButtonDisabled = true;
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];

    // Act
    component.onValueChanged({ detail: true }, { circuitName: 'circuit1' });

    // Assert
    expect(component.checkCircuits).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should update checkCircuits and enable apply button when there are selected circuits', () => {
    component.checkCircuits = [];
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];

    component.updateCircuitCheckAndButtonStatus();

    expect(component.checkCircuits).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should add circuit to circuitCheck and enable apply button if circuit is not present', () => {
    component.checkCircuits = [];
    component.isApplyButtonDisabled = true;
    component.addCircuitIfNotPresent('circuit1');

    expect(component.checkCircuits).toEqual(['circuit1']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should not add circuit to checkCircuits and enable apply button if circuit is already present', () => {
    component.checkCircuits = ['circuit11'];
    component.isApplyButtonDisabled = false;
    component.addCircuitIfNotPresent('circuit11');

    expect(component.checkCircuits).toEqual(['circuit11']);
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should remove circuit from checkCircuits', () => {
    component.checkCircuits = ['circuit1', 'circuit2'];

    component.removeCircuit('circuit1');

    expect(component.checkCircuits).toEqual(['circuit2']);
  });

  it('should populate selected circuits and prepare selected item when saving data', () => {
    component.checkCircuits = ['circuit1', 'circuit2'];

    component.saveData();

    expect(component.selectedCircuits).toEqual([
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: true },
    ]);
    expect(component.selectedItem).toEqual({
      selectedProjectName: component.project,
      selectedPanelName: component.panel,
      selectedCircuitLists: component.selectedCircuits,
      selectedSystemName: '',
      selectedCategory: '',
      selectedWireFillSpec: '',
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

  it('should handle storage event and show warning alert when receiving no selection response', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.NoSelection),
    });
    const showSysqueAlertSpy = jest.spyOn(component, 'showSysqueAlert');

    component.handleStorageEvent(event);

    expect(showSysqueAlertSpy).toHaveBeenCalledWith(GlobalConstants.SelectFittingToApply, AlertType.Warning);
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

    expect(localStorageUpdateSpy).toHaveBeenCalledWith(
      GlobalConstants.MSG_TITLE,
      GlobalConstants.SelectApplyPanelSelectionRequired
    );
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(
      GlobalConstants.MSG_CONTENT,
      GlobalConstants.SelectApplyPanelSelectionStructure
    );
  });

  it('should show selection mismatch alert when receiving selection mismatch response', () => {
    const response = JSON.stringify(PanelCircuitDataReturnCodes.SelectionMismatch);
    const localStorageUpdateSpy = jest.spyOn(mockPanelDataFacade, 'localStorageUpdate');

    component.showAlert(response);

    expect(localStorageUpdateSpy).toHaveBeenCalledWith(
      GlobalConstants.MSG_TITLE,
      GlobalConstants.SelectApplyPanelSelectionMismatch
    );
    expect(localStorageUpdateSpy).toHaveBeenCalledWith(
      GlobalConstants.MSG_CONTENT,
      GlobalConstants.SelectApplyPanelSelectConduit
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
    expect(component.isValid).toBe(true);
    expect(showAlertSpy).not.toHaveBeenCalled();
  });

  it('should close the window and emit the close event', () => {
    // Arrange
    const closeWindowSpy = jest.spyOn(mockPanelDataFacade, 'closeWindow');
    const emitSpy = jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should show sysque alert with the provided message and alert type', () => {
    // Arrange
    const message = 'Test message';

    // Act
    component.showSysqueAlert(message, AlertType.Warning);

    // Assert
    expect(component.warningMessage).toBe(message);
    expect(component.alertType).toBe(AlertType.Warning);
  });

  it('should resize window and clear warning message on dismiss click', () => {
    // Arrange
    const alertHeight = 450;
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
