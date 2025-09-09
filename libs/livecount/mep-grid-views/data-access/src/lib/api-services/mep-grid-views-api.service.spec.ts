import { TestBed } from '@angular/core/testing';
import { MepGridViewsApiService } from './mep-grid-views-api.service';
import { MepGridViewsFacade } from '../+state/mep-grid-views.facade';
import { of } from 'rxjs';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

describe('MepGridViewsApiService', () => {
  let service: MepGridViewsApiService;
  let gridViewsfacadeMock: jest.Mocked<MepGridViewsFacade>;

  beforeEach(() => {
    // Create a mock for the MepGridViewsFacade
    gridViewsfacadeMock = {
      isApplicationSettingsGroupExists$: of(true),
      setDefaultView: jest.fn(),
      getAllMepGridViews: jest.fn(),
      saveMepGridView: jest.fn(),
      updateMepGridView: jest.fn(),
      setSelectedView: jest.fn(),
      checkApplicationSettingsGroupExists: jest.fn(),
    } as unknown as jest.Mocked<MepGridViewsFacade>;

    TestBed.configureTestingModule({
      providers: [
        MepGridViewsApiService,
        { provide: MepGridViewsFacade, useValue: gridViewsfacadeMock }
      ]
    });

    service = TestBed.inject(MepGridViewsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize isApplicationSettingsGroupExists$ from facade', () => {
    expect(service.isApplicationSettingsGroupExists$).toBe(gridViewsfacadeMock.isApplicationSettingsGroupExists$);
  });

  describe('setDefaultView', () => {
    it('should call facade.setDefaultView with the provided view', () => {
      // Arrange
      const mockView: View = { id: 'test-view-id', name: 'Test View', isDefaultView: true };
      
      // Act
      service.setDefaultView(mockView);
      
      // Assert
      expect(gridViewsfacadeMock.setDefaultView).toHaveBeenCalledWith(mockView);
      expect(gridViewsfacadeMock.setDefaultView).toHaveBeenCalledTimes(1);
    });
  });

  describe('getAllMepGridViews', () => {
    it('should call facade.getAllMepGridViews with the viewSettingsGroupKey', () => {
      // Arrange
      service.viewSettingsGroupKey = 'test-settings-key';
      
      // Act
      service.getAllMepGridViews();
      
      // Assert
      expect(gridViewsfacadeMock.getAllMepGridViews).toHaveBeenCalledWith('test-settings-key');
      expect(gridViewsfacadeMock.getAllMepGridViews).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveMepGridView', () => {
    it('should call facade.saveMepGridView with the provided view', () => {
      // Arrange
      const mockView: View = { id: 'test-view-id', name: 'Test View' };
      
      // Act
      service.saveMepGridView(mockView);
      
      // Assert
      expect(gridViewsfacadeMock.saveMepGridView).toHaveBeenCalledWith(mockView);
      expect(gridViewsfacadeMock.saveMepGridView).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateMepGridView', () => {
    it('should call facade.updateMepGridView with the provided parameters', () => {
      // Arrange
      const viewId = 'test-view-id';
      const propertyPath = 'name';
      const newValue = 'Updated View Name';
      
      // Act
      service.updateMepGridView(viewId, propertyPath, newValue);
      
      // Assert
      expect(gridViewsfacadeMock.updateMepGridView).toHaveBeenCalledWith(viewId, propertyPath, newValue);
      expect(gridViewsfacadeMock.updateMepGridView).toHaveBeenCalledTimes(1);
    });
  });

  describe('setSelectedView', () => {
    it('should call facade.setSelectedView with the provided view', () => {
      // Arrange
      const mockView: View = { id: 'test-view-id', name: 'Test View' };
      
      // Act
      service.setSelectedView(mockView);
      
      // Assert
      expect(gridViewsfacadeMock.setSelectedView).toHaveBeenCalledWith(mockView);
      expect(gridViewsfacadeMock.setSelectedView).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkApplicationSettingsGroupExists', () => {
    it('should call facade.checkApplicationSettingsGroupExists', () => {
      // Act
      service.checkApplicationSettingsGroupExists();
      
      // Assert
      expect(gridViewsfacadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalled();
      expect(gridViewsfacadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalledTimes(1);
    });
  });
});