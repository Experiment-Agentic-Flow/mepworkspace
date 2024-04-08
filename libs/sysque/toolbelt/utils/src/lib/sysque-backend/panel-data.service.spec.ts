/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { PanelDataService } from './panel-data.service';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { PanelCircuitDataReturnCodes } from '../../../../feature/src/lib/models/panel-circuit-data-return-codes';
import { SelectedPanelDataItem } from '../../../../feature/src/lib/models/selected-panel-data-item';
import { of } from 'rxjs';

describe('PanelDataService', () => {
  let service: PanelDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    });

    service = TestBed.inject(PanelDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  it('should return panel data', () => {
    const projectName = 'Test Project';
    const initialize = true;
    const panelList = [
      { panelName: 'Panel 1', id: 1 },
      { panelName: 'Panel 2', id: 2 },
      { panelName: 'Panel 3', id: 3 }
    ];
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(panelList);

    service.getPanelData(projectName, initialize).subscribe((data) => {
      expect(data).toEqual(panelList);
    });
  });

  it('should return circuit data', () => {
    const projectName = 'Test Project';
    const panelName = 'Panel 1';
    const circuitList = [
      { circuitName: 'Circuit 1', isSelected: true },
      { circuitName: 'Circuit 2', isSelected: false },
      { circuitName: 'Circuit 3', isSelected: true }
    ];
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(circuitList);

    service.getCircuitData(projectName, panelName).subscribe((data) => {
      expect(data).toEqual(circuitList);
    });
  });

  it('should return project data', () => {
    const projectList = [
      { projectName: 'Project 1', id: 1 },
      { projectName: 'Project 2', id: 2 },
      { projectName: 'Project 3', id: 3 }
    ];
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(projectList);

    service.getProjectData().subscribe((data) => {
      expect(data).toEqual(projectList);
    });
  });

  it('should send request to show window', () => {
    jest.spyOn(service['messageHandler'], 'sendRequest');
    const result = service.onShowWindow();
    expect(service['messageHandler'].sendRequest).toHaveBeenCalledWith(GlobalConstants.ShowWindow);
  });

  it('should validate panel circuit data', () => {
    const expectedResult: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(expectedResult);

    service.validatePanelCircuitData().subscribe((result) => {
      expect(result).toEqual(expectedResult);
    });
  });

  it('should change dialog dimensions', () => {
    const height = 500;
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(of('OK'));
    service.validatePanelCircuitData().subscribe((result) => {
      expect(result).toEqual(of('OK'));
      expect(service['messageHandler'].sendRequest).toHaveBeenCalledWith('ChangeDialogDimensions', [height]);
    });
  });

  it('should send request to close window', () => {
    jest.spyOn(service['messageHandler'], 'sendRequest');
    const result = service.OnCloseWindow();
    expect(service['messageHandler'].sendRequest).toHaveBeenCalledWith('OnCloseWindow');
    expect(result).toBeTruthy();
  });

  it('should apply panel data', () => {
    const circuitList = [{ circuitName: 'Circuit 1', isSelected: true }];
    const item: SelectedPanelDataItem = {
      selectedPanelName: 'Panel 1', selectedCircuitLists: circuitList,
      selectedProjectName: '',
      selectedSystemName: '',
      selectedCategory: '',
      selectedWireFillSpec: ''
    };
    const expectedResult: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    jest.spyOn(service['messageHandler'], 'sendRequest').mockReturnValue(expectedResult);

    service.ApplyPanelData(item).subscribe((result) => {
      expect(result).toEqual(expectedResult);
      expect(service['messageHandler'].sendRequest).toHaveBeenCalledWith('ApplyPanelData', [item]);
    });
  });

});
