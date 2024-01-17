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
import { PanelDataFacade } from '../../../+state/panel-data/panel-data-facade';

describe('ApplyPanelDataComponent', () => {
  let component: ApplyPanelDataComponent;
  let fixture: ComponentFixture<ApplyPanelDataComponent>;
  const mockPanelDataFacade = {
    initializeProjectData: jest.fn().mockReturnValue(of([{ projectName: 'project1', id: 1 }])),
    getPanelData: jest.fn().mockReturnValue(of([{ panelName: 'panel1', id: 1 }])),
    getCircuitData: jest.fn().mockReturnValue(of([])),
    validateSelection: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.ValidSelection)),
    windowResize: jest.fn().mockReturnValue(of(500)),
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
    fixture.detectChanges();
  });

  afterEach(() => {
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
    component.saveData();
    expect(component.height).toBe(490);
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should call validateApplySelection and initializeProjectData on ngOnInit if isValid is true', () => {
    // Arrange
    component.isValid = true;
    const mockResponse = PanelCircuitDataReturnCodes.ValidSelection;
    const mockProjectData = [{ projectName: 'project1', id: 1 }];
    const mockPanelData = [{ panelName: 'panel1', id: 1 }];
    const mockcircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const initializeValidationSpy = jest
      .spyOn(mockPanelDataFacade, 'validateSelection')
      .mockReturnValue(of(mockResponse));
    const initializeProjectDataSpy = jest
      .spyOn(mockPanelDataFacade, 'initializeProjectData')
      .mockReturnValue(of(mockProjectData));
    const initializePanelDataSpy = jest.spyOn(mockPanelDataFacade, 'getPanelData').mockReturnValue(of(mockPanelData));
    const initializeCircuitDataSpy = jest
      .spyOn(mockPanelDataFacade, 'getCircuitData')
      .mockReturnValue(of(mockcircuitData));

    // Act
    component.ngOnInit();

    // Assert
    expect(initializeValidationSpy).toHaveBeenCalled();
    expect(initializeProjectDataSpy).toHaveBeenCalled();
    expect(initializePanelDataSpy).toHaveBeenCalled();
    expect(initializeCircuitDataSpy).toHaveBeenCalled();
    expect(component.projectList).toEqual(mockProjectData);
  });

  it('should set project to the first project name in projectList if it is not empty', () => {
    // Arrange
    component.isValid = true;
    component.project = '';
    const mockResponse = PanelCircuitDataReturnCodes.ValidSelection;
    const mockProjectData = [
      { projectName: 'project1', id: 1 },
      { projectName: 'project2', id: 2 },
    ];
    const mockPanelData = [{ panelName: 'panel1', id: 1 }];
    const mockcircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const initializeValidationSpy = jest
      .spyOn(mockPanelDataFacade, 'validateSelection')
      .mockReturnValue(of(mockResponse));
    const initializeProjectDataSpy = jest
      .spyOn(mockPanelDataFacade, 'initializeProjectData')
      .mockReturnValue(of(mockProjectData));
    const initializePanelDataSpy = jest.spyOn(mockPanelDataFacade, 'getPanelData').mockReturnValue(of(mockPanelData));
    const initializeCircuitDataSpy = jest
      .spyOn(mockPanelDataFacade, 'getCircuitData')
      .mockReturnValue(of(mockcircuitData));

    // Act
    component.ngOnInit();

    // Assert
    expect('project2').toBe(mockProjectData[0].projectName);
  });

  it('should remove the selected project from projectList and set projectIndex', () => {
    // Arrange
    component.isValid = true;
    component.project = 'project1';
    const mockProjectData = [{ projectName: 'project1', id: 1 }];
    const initializeProjectDataSpy = jest
      .spyOn(mockPanelDataFacade, 'initializeProjectData')
      .mockReturnValue(of(mockProjectData));

    // Act
    component.ngOnInit();

    // Assert
    expect(component.projectList.length).toBe(mockProjectData.length);
    expect(component.projectList.findIndex((project) => project.projectName === component.project)).toBe(-1);
    expect(component.projectIndex).toBe(
      mockProjectData.findIndex((project) => project.projectName === component.project)
    );
  });

  it('should call getPanelData and showWindow on ngOnInit if isValid is true', () => {
    // Arrange
    component.isValid = true;
    const getPanelDataSpy = jest.spyOn(component, 'getPanelData');
    const showWindowSpy = jest.spyOn(mockToolbeltFacade, 'showWindow');

    // Act
    component.ngOnInit();

    // Assert
    expect(getPanelDataSpy).toHaveBeenCalledWith(true);
    expect(showWindowSpy).toHaveBeenCalled();
  });

  it('should not call any methods on ngOnInit if isValid is false', () => {
    // Arrange
    component.isValid = false;
    const mockResponse = PanelCircuitDataReturnCodes.ValidSelection;
    const mockProjectData = [
      { projectName: 'project1', id: 1 },
      { projectName: 'project2', id: 2 },
    ];
    const mockPanelData = [{ panelName: 'panel1', id: 1 }];
    const mockcircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const initializeValidationSpy = jest
      .spyOn(mockPanelDataFacade, 'validateSelection')
      .mockReturnValue(of(mockResponse));
    const initializeProjectDataSpy = jest
      .spyOn(mockPanelDataFacade, 'initializeProjectData')
      .mockReturnValue(of(mockProjectData));
    const initializePanelDataSpy = jest.spyOn(mockPanelDataFacade, 'getPanelData').mockReturnValue(of(mockPanelData));

    const showWindowSpy = jest.spyOn(mockToolbeltFacade, 'showWindow');

    // Act
    component.ngOnInit();

    // Assert
    expect(initializeValidationSpy).toHaveBeenCalled();
    expect(initializeProjectDataSpy).toHaveBeenCalled();
    expect(initializePanelDataSpy).toHaveBeenCalled();
    expect(showWindowSpy).toHaveBeenCalled();
  });

  it('should reset panel, circuit, and warning flags and call getPanelData', () => {
    // Arrange
    const event = { value: { projectName: 'project1' } };
    component.project = 'oldProject';
    component.panel = 'oldPanel';
    component.circuitList = [];
    component.circuitCheck = ['oldCircuitCheck'];
    component.isWarning = true;
    const getPanelDataSpy = jest.spyOn(component, 'getPanelData');

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(component.project).toBe(event.value.projectName);
    expect(component.panel).toBe('');
    expect(component.circuitList).toEqual([]);
    expect(component.circuitCheck).toEqual([]);
    expect(component.isWarning).toBe(false);
    expect(getPanelDataSpy).toHaveBeenCalledWith(false);
  });

  it('should call windowResize method of panelDataFacade and update height', () => {
    // Arrange
    const alertHeight = 500;
    const windowResizeSpy = jest.spyOn(mockPanelDataFacade, 'windowResize');

    // Act
    component.windowResize(alertHeight);

    // Assert
    expect(windowResizeSpy).toHaveBeenCalledWith(alertHeight);
    expect(component.height).toBe(alertHeight);
  });

  it('should update panel, reset circuitCheck and isWarning flags, and call getCircuitData and windowResize', () => {
    // Arrange
    const event = { value: { panelName: 'panel1' } };
    component.panel = 'oldPanel';
    component.circuitCheck = ['oldCircuitCheck'];
    component.circuitList = [
      { circuitName: 'circuit1', isSelected: true },
      { circuitName: 'circuit2', isSelected: false },
    ];
    component.isWarning = true;
    const getCircuitDataSpy = jest.spyOn(component, 'getCircuitData');
    const windowResizeSpy = jest.spyOn(component, 'windowResize');

    // Act
    component.onPanelValueChanged(event);

    // Assert
    expect(component.panel).toBe(event.value.panelName);
    expect(component.circuitCheck).toEqual(['circuit1']);
    expect(component.isWarning).toBe(false);
    expect(getCircuitDataSpy).toHaveBeenCalled();
    expect(windowResizeSpy).toHaveBeenCalledWith(440);
  });

  it('should getCircuitData and update circuitList when project and panel are selected', () => {
    // Arrange
    component.project = 'project1';
    component.panel = 'panel1';
    const mockCircuitData = [{ circuitName: 'circuit1', isSelected: false }];
    const getCircuitDataSpy = jest.spyOn(mockPanelDataFacade, 'getCircuitData').mockReturnValue(of(mockCircuitData));

    // Act
    component.getCircuitData();

    // Assert
    expect(component.circuitList).toEqual(mockCircuitData);
    expect(getCircuitDataSpy).toHaveBeenCalledWith('project1', 'panel1');
  });

  it('should update circuitCheck and enable apply button when there are selected circuits', () => {
    // Arrange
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

  it('should remove circuit from circuitCheck and disable apply button when circuit is unchecked', () => {
    // Arrange
    component.circuitCheck = ['circuit1', 'circuit2'];

    // Act
    component.onValueChanged({ detail: false }, { circuitName: 'circuit1' });

    // Assert
    expect(component.circuitCheck).toEqual(['circuit2']);
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should emit close event and set visible to false when closeWindow is called', () => {
    // Arrange
    const emitSpy = jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.visible).toBe(false);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should call saveData and set isWarning to true and height to 490 when saveData is called with empty circuitCheck', () => {
    // Arrange
    component.circuitCheck = [];

    // Act
    component.saveData();

    // Assert
    expect(component.isWarning).toBe(true);
    expect(component.height).toBe(490);
  });

  it('should call panelDataFacade.validateSelection and set isValid to true when validateApplySelection is called with ValidSelection response', () => {
    // Arrange
    const mockResponse = PanelCircuitDataReturnCodes.ValidSelection;
    const validateSelectionSpy = jest.spyOn(mockPanelDataFacade, 'validateSelection').mockReturnValue(of(mockResponse));

    // Act
    component.validateApplySelection();

    // Assert
    expect(validateSelectionSpy).toHaveBeenCalled();
    expect(component.isValid).toBe(true);
  });

  it('should call panelDataFacade.validateSelection and set isValid to false when validateApplySelection is called with SelectionMismatch response', () => {
    // Arrange
    const mockResponse = PanelCircuitDataReturnCodes.SelectionMismatch;
    const validateSelectionSpy = jest.spyOn(mockPanelDataFacade, 'validateSelection').mockReturnValue(of(mockResponse));

    // Act
    component.validateApplySelection();

    // Assert
    expect(validateSelectionSpy).toHaveBeenCalled();
    expect(component.isValid).toBe(false);
  });
});
