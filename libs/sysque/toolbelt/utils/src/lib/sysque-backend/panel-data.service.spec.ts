/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { PanelDataService } from './panel-data.service';
import { PanelCircuitDataReturnCodes } from '../../../../feature/src/lib/models/panel-circuit-data-return-codes';
import { SelectedPanelDataItem } from '../../../../feature/src/lib/models/selected-panel-data-item';
import { of } from 'rxjs';
import { CircuitList } from '../../../../feature/src/lib/models/paneldata-info';

describe('PanelDataService', () => {
  let service: PanelDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});

    service = TestBed.inject(PanelDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return panel data', async () => {
    // Arrange
    const projectName = 'Test Project';
    const initialize = true;
    const panelList = [
      { panelName: 'Panel 1', id: 1 },
      { panelName: 'Panel 2', id: 2 },
      { panelName: 'Panel 3', id: 3 },
    ];
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve(panelList));

    // Act
    const resultedPanelList = (await service.getPanelData(projectName, initialize)) as string[];

    // Assert
    expect(resultedPanelList).toEqual(panelList);
  });

  it('should return circuit data', async () => {
    // Arrange
    const projectName = 'Test Project';
    const panelName = 'Panel 1';
    const circuitList = [
      { circuitName: 'Circuit 1', isSelected: true },
      { circuitName: 'Circuit 2', isSelected: false },
      { circuitName: 'Circuit 3', isSelected: true },
    ];
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve(circuitList));

    // Act
    const resultedCircuitList = (await service.getCircuitData(projectName, panelName)) as CircuitList[];
    
    // Assert
    expect(resultedCircuitList).toEqual(circuitList);
  });

  it('should return project data', async () => {
    const projectList = [
      { projectName: 'Project 1' },
      { projectName: 'Project 2' },
      { projectName: 'Project 3' },
    ];
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve(projectList));

    const resultProjectList = await service.getProjectData() as string[];
    
    expect(resultProjectList).toEqual(projectList);
  });

  it('should validate panel circuit data', () => {
    const expectedResult: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedResult));

    service.validatePanelCircuitData().subscribe((result) => {
      expect(result).toEqual(expectedResult);
    });
  });

  it('should change dialog dimensions', () => {
    const height = 500;
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve('OK'));
    service.validatePanelCircuitData().subscribe((result) => {
      expect(result).toEqual(of('OK'));
      expect(service['messageHandler'].sendRequestAsync).toHaveBeenCalledWith('ChangeDialogDimensions', [height]);
    });
  });

  it('should send request to close window', () => {
    jest.spyOn(service['messageHandler'], 'sendRequestAsync');
    const result = service.OnCloseWindow();
    expect(service['messageHandler'].sendRequestAsync).toHaveBeenCalledWith('OnCloseWindow');
    expect(result).toBeTruthy();
  });

  it('should apply panel data', () => {
    const circuitList = [{ circuitName: 'Circuit 1', isSelected: true }];
    const item: SelectedPanelDataItem = {
      selectedPanelName: 'Panel 1',
      selectedCircuitLists: circuitList,
      selectedProjectName: '',
      selectedSystemName: '',
      selectedCategory: '',
      selectedWireFillSpec: '',
    };
    const expectedResult: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    jest.spyOn(service['messageHandler'], 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedResult));

    service.ApplyPanelData(item).subscribe((result) => {
      expect(result).toEqual(expectedResult);
      expect(service['messageHandler'].sendRequestAsync).toHaveBeenCalledWith('ApplyPanelData', [item]);
    });
  });  

});
