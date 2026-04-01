import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { GridViewsApiService } from './grid-views-api.service';
import { GridViewsFacade } from '../+state/grid-views.facade';
import { of } from 'rxjs';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

describe('GridViewsApiService', () => {
  let service: GridViewsApiService;
  let gridViewsFacadeMock: jest.Mocked<GridViewsFacade>;
  let isGridEditedSignal = signal(false);
  const mockView: View = {
    id: 'test-view-id',
    name: 'Test View',
    gridConfig: [],
    isDefaultView: false,
  };

  beforeEach(() => {
    isGridEditedSignal = signal(false);

    gridViewsFacadeMock = {
      isApplicationSettingsGroupExists$: of(true),
      setDefaultView: jest.fn(),
      getAllMepGridViews: jest.fn(),
      saveMepGridView: jest.fn(),
      updateMepGridView: jest.fn(),
      setSelectedView: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      checkApplicationSettingsGroupExists: jest.fn(),
      isGridViewUpdated$: of(false),
      selectedView$: of(mockView),
      setGridEdited: jest.fn((isEdited: boolean) => isGridEditedSignal.set(isEdited)),
      isGridEdited: isGridEditedSignal,
    } as unknown as jest.Mocked<GridViewsFacade>;

    TestBed.configureTestingModule({
      providers: [
        GridViewsApiService,
        { provide: GridViewsFacade, useValue: gridViewsFacadeMock },
      ],
    });

    service = TestBed.inject(GridViewsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize isApplicationSettingsGroupExists$ from facade', () => {
    expect(service.isApplicationSettingsGroupExists$).toBe(gridViewsFacadeMock.isApplicationSettingsGroupExists$);
  });

  describe('setDefaultView', () => {
    it('should call facade.setDefaultView with the provided view', () => {
      const view: View = { id: 'test-view-id', name: 'Test View', isDefaultView: true };

      service.setDefaultView(view);

      expect(gridViewsFacadeMock.setDefaultView).toHaveBeenCalledWith(view);
      expect(gridViewsFacadeMock.setDefaultView).toHaveBeenCalledTimes(1);
    });
  });

  describe('getAllMepGridViews', () => {
    it('should call facade.getAllMepGridViews with the viewSettingsGroupKey', () => {
      service.viewSettingsGroupKey = 'test-settings-key';

      service.getAllMepGridViews();

      expect(gridViewsFacadeMock.getAllMepGridViews).toHaveBeenCalledWith('test-settings-key');
      expect(gridViewsFacadeMock.getAllMepGridViews).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveMepGridView', () => {
    it('should call facade.saveMepGridView with the provided view', () => {
      const view: View = { id: 'test-view-id', name: 'Test View' };

      service.saveMepGridView(view);

      expect(gridViewsFacadeMock.saveMepGridView).toHaveBeenCalledWith(view);
      expect(gridViewsFacadeMock.saveMepGridView).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateMepGridView', () => {
    it('should call facade.updateMepGridView with the provided parameters', () => {
      const viewId = 'test-view-id';
      const propertyPath = 'name';
      const newValue = 'Updated View Name';

      service.updateMepGridView(viewId, propertyPath, newValue);

      expect(gridViewsFacadeMock.updateMepGridView).toHaveBeenCalledWith(viewId, propertyPath, newValue);
      expect(gridViewsFacadeMock.updateMepGridView).toHaveBeenCalledTimes(1);
    });
  });

  describe('setSelectedView', () => {
    it('should call facade.setSelectedView with the provided view', () => {
      const view: View = { id: 'test-view-id', name: 'Test View' };

      service.setSelectedView(view);

      expect(gridViewsFacadeMock.setSelectedView).toHaveBeenCalledWith(view);
      expect(gridViewsFacadeMock.setSelectedView).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkApplicationSettingsGroupExists', () => {
    it('should call facade.checkApplicationSettingsGroupExists', () => {
      service.checkApplicationSettingsGroupExists();

      expect(gridViewsFacadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalled();
      expect(gridViewsFacadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalledTimes(1);
    });
  });

  describe('isGridViewUpdated$', () => {
    it('should expose isGridViewUpdated$ from GridViewsFacade', (done) => {
      service.isGridViewUpdated$.subscribe((isUpdated) => {
        expect(isUpdated).toBe(false);
        done();
      });
    });

    it('should reflect changes in grid view update state', (done) => {
      gridViewsFacadeMock.isGridViewUpdated$ = of(true);
      const newService = new GridViewsApiService(gridViewsFacadeMock);

      newService.isGridViewUpdated$.subscribe((isUpdated) => {
        expect(isUpdated).toBe(true);
        done();
      });
    });
  });

  describe('selectedView$', () => {
    it('should expose selectedView$ from gridViewsFacadeMock', (done) => {
      service.selectedView$.subscribe((view) => {
        expect(view).toEqual(mockView);
        done();
      });
    });

    it('should reflect changes in selected view', (done) => {
      const updatedView: View = { ...mockView, name: 'Updated View' };
      gridViewsFacadeMock.selectedView$ = of(updatedView);
      const newService = new GridViewsApiService(gridViewsFacadeMock);

      newService.selectedView$.subscribe((view) => {
        expect(view).toEqual(updatedView);
        expect(view.name).toBe('Updated View');
        done();
      });
    });
  });

  describe('setIsGridUpdated', () => {
    it('should call setIsGridUpdated on gridViewsFacadeMock with true', () => {
      service.setIsGridUpdated(true);

      expect(gridViewsFacadeMock.setIsGridUpdated).toHaveBeenCalledWith(true);
      expect(gridViewsFacadeMock.setIsGridUpdated).toHaveBeenCalledTimes(1);
    });

    it('should call setIsGridUpdated on gridViewsFacadeMock with false', () => {
      service.setIsGridUpdated(false);

      expect(gridViewsFacadeMock.setIsGridUpdated).toHaveBeenCalledWith(false);
      expect(gridViewsFacadeMock.setIsGridUpdated).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadSelectedViewGridConfig', () => {
    it('should call loadSelectedViewGridConfig on gridViewsFacadeMock and return result', async () => {
      const mockGridConfig = [
        { id: 'col1', name: 'Column 1', type: 'string' },
        { id: 'col2', name: 'Column 2', type: 'number' },
      ];
      (gridViewsFacadeMock.loadSelectedViewGridConfig as jest.Mock).mockResolvedValue(mockGridConfig);

      const result = await service.loadSelectedViewGridConfig();

      expect(gridViewsFacadeMock.loadSelectedViewGridConfig).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockGridConfig);
    });
  });

  describe('grid edited state', () => {
    it('should expose isGridEdited signal from facade', () => {
      expect(service.isGridEdited()).toBe(false);
      isGridEditedSignal.set(true);
      expect(service.isGridEdited()).toBe(true);
    });

    it('should call setGridEdited on facade', () => {
      service.setGridEdited(true);

      expect(gridViewsFacadeMock.setGridEdited).toHaveBeenCalledWith(true);
      expect(service.isGridEdited()).toBe(true);
    });
  });
});
