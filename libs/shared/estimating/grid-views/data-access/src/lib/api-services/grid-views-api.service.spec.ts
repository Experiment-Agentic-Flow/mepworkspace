import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { GridViewsApiService } from './grid-views-api.service';
import { GridViewsFacade } from '../+state/grid-views.facade';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

describe('GridViewsApiService', () => {
  let service: GridViewsApiService;
  let facadeMock: GridViewsFacade;
  let isGridEditedSignal = signal(false);

  const mockView: View = {
    id: 'test-view-id',
    name: 'Test View',
    gridConfig: [],
    isDefaultView: false,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    isGridEditedSignal = signal(false);

    facadeMock = MockService(GridViewsFacade, {
      isGridEdited: isGridEditedSignal,
      setGridEdited: jest.fn((v: boolean) => isGridEditedSignal.set(v)),
      setDefaultView: jest.fn(),
      getAllGridViews: jest.fn(),
      saveGridView: jest.fn(),
      getGridViewById: jest.fn(),
      updateGridView: jest.fn(),
      deleteGridView: jest.fn(),
      setSelectedView: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      checkApplicationSettingsGroupExists: jest.fn(),
      isApplicationSettingsGroupExists$: jest.fn().mockReturnValue(of(true)),
      isGridViewUpdated$: jest.fn().mockReturnValue(of(false)),
      selectedView$: jest.fn().mockReturnValue(of(mockView)),
      views$: jest.fn().mockReturnValue(of([mockView])),
      selectedViewSignal: jest.fn().mockReturnValue(signal(mockView)),
      isGridViewUpdatedSignal: jest.fn().mockReturnValue(signal(false)),
      updateGridViewSuccessEvent$: jest.fn().mockReturnValue(of(mockView)),
    });

    TestBed.configureTestingModule({
      providers: [GridViewsApiService, { provide: GridViewsFacade, useValue: facadeMock }],
    });

    service = TestBed.inject(GridViewsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── isGridEdited ──────────────────────────────────────────────────────────

  describe('isGridEdited', () => {
    it('should expose the isGridEdited signal from the facade', () => {
      expect(service.isGridEdited()).toBe(false);

      isGridEditedSignal.set(true);

      expect(service.isGridEdited()).toBe(true);
    });
  });

  // ── setGridEdited ─────────────────────────────────────────────────────────

  describe('setGridEdited', () => {
    it('should call facade.setGridEdited and update the signal', () => {
      service.setGridEdited(true);

      expect(facadeMock.setGridEdited).toHaveBeenCalledWith(true);
      expect(service.isGridEdited()).toBe(true);
    });
  });

  // ── setDefaultView ────────────────────────────────────────────────────────

  describe('setDefaultView', () => {
    it('should call facade.setDefaultView with view and gridId=undefined', () => {
      const view: View = { id: 'test-view-id', name: 'Test View', isDefaultView: true };
      service.setDefaultView(view);

      expect(facadeMock.setDefaultView).toHaveBeenCalledWith(view, undefined);
    });

    it('should call facade.setDefaultView with view and named gridId', () => {
      const view: View = { id: 'test-view-id', name: 'Test View', isDefaultView: true };
      service.setDefaultView(view, 'my-grid');

      expect(facadeMock.setDefaultView).toHaveBeenCalledWith(view, 'my-grid');
    });
  });

  // ── isApplicationSettingsGroupExists$ ─────────────────────────────────────

  describe('isApplicationSettingsGroupExists$', () => {
    it('should delegate to facade method with no gridId', (done) => {
      service.isApplicationSettingsGroupExists$().subscribe((result) => {
        expect(result).toBe(true);
        expect(facadeMock.isApplicationSettingsGroupExists$).toHaveBeenCalledWith(undefined);
        done();
      });
    });

    it('should delegate to facade method with a named gridId', (done) => {
      service.isApplicationSettingsGroupExists$('my-grid').subscribe(() => {
        expect(facadeMock.isApplicationSettingsGroupExists$).toHaveBeenCalledWith('my-grid');
        done();
      });
    });
  });

  // ── isGridViewUpdated$ ────────────────────────────────────────────────────

  describe('isGridViewUpdated$', () => {
    it('should delegate to facade method and emit the current flag', (done) => {
      service.isGridViewUpdated$().subscribe((result) => {
        expect(result).toBe(false);
        expect(facadeMock.isGridViewUpdated$).toHaveBeenCalledWith(undefined);
        done();
      });
    });
  });

  // ── isGridViewUpdated (signal) ────────────────────────────────────────────

  describe('isGridViewUpdated (signal)', () => {
    it('should delegate to facade.isGridViewUpdatedSignal with no gridId', () => {
      const sig = service.isGridViewUpdated();

      expect(facadeMock.isGridViewUpdatedSignal).toHaveBeenCalledWith(undefined);
      expect(sig()).toBe(false);
    });

    it('should pass the gridId to facade.isGridViewUpdatedSignal', () => {
      service.isGridViewUpdated('my-grid');

      expect(facadeMock.isGridViewUpdatedSignal).toHaveBeenCalledWith('my-grid');
    });
  });

  // ── selectedView$ ─────────────────────────────────────────────────────────

  describe('selectedView$', () => {
    it('should delegate to facade.selectedView$ and emit the current view', (done) => {
      service.selectedView$().subscribe((view) => {
        expect(view).toEqual(mockView);
        expect(facadeMock.selectedView$).toHaveBeenCalledWith(undefined);
        done();
      });
    });
  });

  // ── selectedView (signal) ─────────────────────────────────────────────────

  describe('selectedView (signal)', () => {
    it('should delegate to facade.selectedViewSignal with no gridId', () => {
      const sig = service.selectedView();

      expect(facadeMock.selectedViewSignal).toHaveBeenCalledWith(undefined);
      expect(sig()).toEqual(mockView);
    });

    it('should pass the gridId to facade.selectedViewSignal', () => {
      service.selectedView('my-grid');

      expect(facadeMock.selectedViewSignal).toHaveBeenCalledWith('my-grid');
    });
  });

  // ── views$ ────────────────────────────────────────────────────────────────

  describe('views$', () => {
    it('should delegate to facade.views$ with no gridId', (done) => {
      service.views$().subscribe((views) => {
        expect(views).toEqual([mockView]);
        expect(facadeMock.views$).toHaveBeenCalledWith(undefined);
        done();
      });
    });

    it('should delegate to facade.views$ with a named gridId', (done) => {
      service.views$('my-grid').subscribe(() => {
        expect(facadeMock.views$).toHaveBeenCalledWith('my-grid');
        done();
      });
    });
  });

  // ── getAllGridViews ────────────────────────────────────────────────────────

  describe('getAllGridViews', () => {
    it('should call facade.getAllGridViews with no gridId', () => {
      service.getAllGridViews();

      expect(facadeMock.getAllGridViews).toHaveBeenCalledWith(undefined);
    });

    it('should call facade.getAllGridViews with a named gridId', () => {
      service.getAllGridViews('my-grid');

      expect(facadeMock.getAllGridViews).toHaveBeenCalledWith('my-grid');
    });
  });

  // ── saveGridView ──────────────────────────────────────────────────────────

  describe('saveGridView', () => {
    it('should call facade.saveGridView with view and no gridId', () => {
      service.saveGridView(mockView);

      expect(facadeMock.saveGridView).toHaveBeenCalledWith(mockView, undefined);
    });

    it('should call facade.saveGridView with view and named gridId', () => {
      service.saveGridView(mockView, 'my-grid');

      expect(facadeMock.saveGridView).toHaveBeenCalledWith(mockView, 'my-grid');
    });
  });

  // ── getGridViewById ───────────────────────────────────────────────────────

  describe('getGridViewById', () => {
    it('should call facade.getGridViewById with id and no gridId', () => {
      service.getGridViewById('test-id');

      expect(facadeMock.getGridViewById).toHaveBeenCalledWith('test-id', undefined);
    });

    it('should call facade.getGridViewById with id and named gridId', () => {
      service.getGridViewById('test-id', 'my-grid');

      expect(facadeMock.getGridViewById).toHaveBeenCalledWith('test-id', 'my-grid');
    });
  });

  // ── updateGridView ────────────────────────────────────────────────────────

  describe('updateGridView', () => {
    it('should call facade.updateGridView with params and no gridId', () => {
      service.updateGridView('test-id', 'name', 'new-name');

      expect(facadeMock.updateGridView).toHaveBeenCalledWith('test-id', 'name', 'new-name', undefined);
    });

    it('should call facade.updateGridView with params and named gridId', () => {
      service.updateGridView('test-id', 'name', 'new-name', 'my-grid');

      expect(facadeMock.updateGridView).toHaveBeenCalledWith('test-id', 'name', 'new-name', 'my-grid');
    });
  });

  // ── deleteGridView ────────────────────────────────────────────────────────

  describe('deleteGridView', () => {
    it('should call facade.deleteGridView with id and no gridId', () => {
      service.deleteGridView('test-id');

      expect(facadeMock.deleteGridView).toHaveBeenCalledWith('test-id', undefined);
    });

    it('should call facade.deleteGridView with id and named gridId', () => {
      service.deleteGridView('test-id', 'my-grid');

      expect(facadeMock.deleteGridView).toHaveBeenCalledWith('test-id', 'my-grid');
    });
  });

  // ── setSelectedView ───────────────────────────────────────────────────────

  describe('setSelectedView', () => {
    it('should call facade.setSelectedView with view and no gridId', () => {
      service.setSelectedView(mockView);

      expect(facadeMock.setSelectedView).toHaveBeenCalledWith(mockView, undefined);
    });

    it('should call facade.setSelectedView with view and named gridId', () => {
      service.setSelectedView(mockView, 'my-grid');

      expect(facadeMock.setSelectedView).toHaveBeenCalledWith(mockView, 'my-grid');
    });
  });

  // ── checkApplicationSettingsGroupExists ──────────────────────────────────

  describe('checkApplicationSettingsGroupExists', () => {
    it('should call facade.checkApplicationSettingsGroupExists with no gridId', () => {
      service.checkApplicationSettingsGroupExists();

      expect(facadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalledWith(undefined);
    });

    it('should call facade.checkApplicationSettingsGroupExists with a named gridId', () => {
      service.checkApplicationSettingsGroupExists('my-grid');

      expect(facadeMock.checkApplicationSettingsGroupExists).toHaveBeenCalledWith('my-grid');
    });
  });

  // ── setIsGridUpdated ──────────────────────────────────────────────────────

  describe('setIsGridUpdated', () => {
    it('should call facade.setIsGridUpdated with true and no gridId', () => {
      service.setIsGridUpdated(true);

      expect(facadeMock.setIsGridUpdated).toHaveBeenCalledWith(true, undefined);
    });

    it('should call facade.setIsGridUpdated with false and named gridId', () => {
      service.setIsGridUpdated(false, 'my-grid');

      expect(facadeMock.setIsGridUpdated).toHaveBeenCalledWith(false, 'my-grid');
    });
  });

  // ── loadSelectedViewGridConfig ────────────────────────────────────────────

  describe('loadSelectedViewGridConfig', () => {
    it('should delegate to facade.loadSelectedViewGridConfig with no gridId', async () => {
      // Arrange
      const mockConfig = [{ id: 'col1', name: 'Column 1', type: 'string' }];
      (facadeMock.loadSelectedViewGridConfig as jest.Mock).mockResolvedValue(mockConfig);

      // Act
      const result = await service.loadSelectedViewGridConfig();

      // Assert
      expect(facadeMock.loadSelectedViewGridConfig).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConfig);
    });

    it('should delegate to facade.loadSelectedViewGridConfig with a named gridId', async () => {
      // Arrange
      const mockConfig = [{ id: 'col2', name: 'Column 2', type: 'number' }];
      (facadeMock.loadSelectedViewGridConfig as jest.Mock).mockResolvedValue(mockConfig);

      // Act
      const result = await service.loadSelectedViewGridConfig('my-grid');

      // Assert
      expect(facadeMock.loadSelectedViewGridConfig).toHaveBeenCalledWith('my-grid');
      expect(result).toEqual(mockConfig);
    });
  });

  // ── updateGridViewSuccessEvent$ ───────────────────────────────────────────

  describe('updateGridViewSuccessEvent$', () => {
    it('should delegate to facade.updateGridViewSuccessEvent$ with no gridId', (done) => {
      service.updateGridViewSuccessEvent$().subscribe((view) => {
        expect(view).toEqual(mockView);
        expect(facadeMock.updateGridViewSuccessEvent$).toHaveBeenCalledWith(undefined);
        done();
      });
    });

    it('should delegate to facade.updateGridViewSuccessEvent$ with a named gridId', (done) => {
      service.updateGridViewSuccessEvent$('my-grid').subscribe(() => {
        expect(facadeMock.updateGridViewSuccessEvent$).toHaveBeenCalledWith('my-grid');
        done();
      });
    });
  });
});
