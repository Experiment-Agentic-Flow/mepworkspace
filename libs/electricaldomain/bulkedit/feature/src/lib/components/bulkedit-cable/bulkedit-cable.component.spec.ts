import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditFacade,
  BulkEditFilterProviderService,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, of } from 'rxjs';
import { BulkEditCableComponent } from './bulkedit-cable.component';
import * as Helper from '../common/helper';

describe('BulkEditCableComponent', () => {
  let component: BulkEditCableComponent;
  let fixture: ComponentFixture<BulkEditCableComponent>;
  let registeredApplyHandler: () => Promise<void>;

  const cableFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    getBulkCables: jest.fn(),
  };

  const bulkEditFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    isWaitingForFilterSignal: signal(false),
    batchUpdatingSignal: signal(false),
    batchUpdateErrorSignal: signal(null),
    batchApplyingSignal: signal(false),
    rowOptionsSignal: signal({}),
    extraColumnsSignal: signal([]),
    extraColumnsValuesSignal: signal({}),
    modifiedCableIdsSignal: signal([]),
    getBulkCables: jest.fn(),
    batchUpdateCables: jest.fn(),
    batchApplyCables: jest.fn(),
    setValidationErrors: jest.fn(),
    updateBulkCableRow: jest.fn(),
    getRowCableOptionsWithCurrentState: jest.fn(),
  };

  const bulkEditApplyServiceStub = {
    register: jest.fn((handler: () => Promise<void>) => {
      registeredApplyHandler = handler;
    }),
    unregister: jest.fn(),
    applyChanges: jest.fn(),
  };

  const bulkEditFilterProviderServiceStub = {
    requestFilter: jest.fn(),
    filter$: of(undefined),
  };

  const activatedRouteStub = {
    parent: {
      snapshot: {
        paramMap: {
          get: (key: string) => (key === 'projectId' ? 'test-project-id' : null),
        },
      },
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    bulkEditApplyServiceStub.register.mockImplementation((handler: () => Promise<void>) => {
      registeredApplyHandler = handler;
    });
    await TestBed.configureTestingModule({
      imports: [
        BulkEditCableComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacadeStub },
        { provide: BulkEditFacade, useValue: bulkEditFacadeStub },
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceStub },
        { provide: BulkEditFilterProviderService, useValue: bulkEditFilterProviderServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditCableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getBulkCables on the facade with the projectId from the parent route', () => {
    expect(bulkEditFacadeStub.getBulkCables).toHaveBeenCalledWith('test-project-id');
  });

  describe('applyCableChanges - grid repaint on batch apply completion', () => {
    it('should repaint grid when batchApplyingSignal transitions from true to false', async () => {
      // Arrange
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Simulate batch apply in progress
      bulkEditFacadeStub.batchApplyingSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called yet
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Simulate batch apply completion (true → false)
      bulkEditFacadeStub.batchApplyingSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint called when transitioning from true to false
      expect(mockRepaint).toHaveBeenCalledTimes(1);
    });

    it('should not repaint grid on other signal transitions', async () => {
      // Arrange
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Emit false → false (no transition)
      bulkEditFacadeStub.batchApplyingSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Emit true → true (no transition)
      bulkEditFacadeStub.batchApplyingSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: still not called
      expect(mockRepaint).not.toHaveBeenCalled();
    });
  });

  describe('BulkEditCableComponent - applyCableChanges race condition fix', () => {
    it('should not dispatch batchApplyCables until batchUpdateCables HTTP completes when there is a pending cable type edit on apply', async () => {
      // Arrange
      const cableId = ['cable-1', 'cable-2'];

      // Prior name/description change already committed to the store (not yet applied)
      bulkEditFacadeStub.modifiedCableIdsSignal.set(cableId);
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: cableId[0], name: 'Updated Cable Name', description: 'Test description', cableType: { id: 42 } },
        { id: cableId[1], name: 'Updated Cable Name', description: 'Test description', cableType: { id: 42 } },
      ]);

      // Pending cable type edit in the grid: saveEditData will trigger batchUpdateCables → HTTP in-flight
      bulkEditFacadeStub.batchUpdatingSignal.set(true);

      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      // Override the viewChild signal: simulate a grid with a pending cable type edit
      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(false), // After saveEditData - indicates validation passed and changes saved
          saveEditData: mockSaveEditData,
        },
      });

      // Override batchUpdating$ with a controlled Subject to decouple from Angular's effect scheduler
      // Emits true immediately to simulate the in-flight HTTP request from batchUpdateCables,
      // then will emit false when we trigger completion of the HTTP request later in the test
      const batchUpdating$ = new BehaviorSubject<boolean>(true);
      (component as any).batchUpdating$ = batchUpdating$.asObservable();

      // Act: trigger the apply handler registered during ngOnInit
      const applyPromise = registeredApplyHandler();

      // Drain microtasks: allow saveEditData() Promise to resolve
      await Promise.resolve();
      await Promise.resolve();

      // Assert: batchApplyCables must NOT be called while HTTP is still in-flight
      expect(bulkEditFacadeStub.batchApplyCables).not.toHaveBeenCalled();

      // Simulate: batchUpdateCablesSuccess received → batchUpdating flips to false
      batchUpdating$.next(false);
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Wait for the full apply flow to complete
      await applyPromise;

      // Assert: saveEditData was called first, then batchApplyCables after HTTP completed
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeStub.batchApplyCables).toHaveBeenCalledWith('test-project-id', [
        expect.objectContaining({
          id: cableId[0],
          name: 'Updated Cable Name',
          description: 'Test description',
          cableType: { id: 42 },
        }),
        expect.objectContaining({
          id: cableId[1],
          name: 'Updated Cable Name',
          description: 'Test description',
          cableType: { id: 42 },
        }),
      ]);
    });
    it('should rethrow the error and not call batchApplyCables when saveEditData fails', async () => {
      // Arrange
      const saveError = new Error('Grid save failed');

      bulkEditFacadeStub.modifiedCableIdsSignal.set(['cable-1']);
      bulkEditFacadeStub.batchUpdatingSignal.set(false);
      bulkEditFacadeStub.batchUpdateErrorSignal.set(null);

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: jest.fn().mockRejectedValue(saveError),
        },
      });

      // Act & Assert
      await expect(registeredApplyHandler()).rejects.toThrow('Grid save failed');
      expect(bulkEditFacadeStub.batchApplyCables).not.toHaveBeenCalled();
    });
  });

  describe('applyCableChanges - validation error handling', () => {
    it('should call showToast and not proceed with apply when saveEditData detects validation error', async () => {
      // Arrange
      const mockRepaint = jest.fn();
      const mockShowToast = jest.spyOn(Helper, 'showToast').mockImplementation(() => {});
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(true), // After saveEditData - indicates validation error
          saveEditData: mockSaveEditData,
          repaint: mockRepaint,
        },
      });

      bulkEditFacadeStub.modifiedCableIdsSignal.set(['cable-1']);
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-1', name: 'Cable 1', description: 'Test', temperature: -50 },
      ]);

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(mockShowToast).toHaveBeenCalledWith('bulkedit.common.validation.applyCanceledDueToValidationError');
      expect(bulkEditFacadeStub.batchApplyCables).not.toHaveBeenCalled();
    });

    it('should not call batchApplyCables when validation fails during apply', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(true), // After saveEditData - still has edit data = validation failed
          saveEditData: mockSaveEditData,
        },
      });

      bulkEditFacadeStub.modifiedCableIdsSignal.set(['cable-1']);
      bulkEditFacadeStub.bulkCablesSignal.set([{ id: 'cable-1', name: 'Cable 1', temperature: -50 }]);

      // Act
      await registeredApplyHandler();

      // Assert
      expect(bulkEditFacadeStub.batchApplyCables).not.toHaveBeenCalled();
    });

    it('should proceed with apply when saveEditData succeeds (hasEditData returns false)', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);
      const mockRepaint = jest.fn();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(false), // After saveEditData - no pending edits = success
          saveEditData: mockSaveEditData,
          repaint: mockRepaint,
        },
      });

      bulkEditFacadeStub.modifiedCableIdsSignal.set(['cable-1']);
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-1', name: 'Cable 1', description: 'Test', temperature: 30 },
      ]);
      bulkEditFacadeStub.batchUpdatingSignal.set(false);
      bulkEditFacadeStub.batchUpdateErrorSignal.set(null);

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeStub.batchApplyCables).toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-1', name: 'Cable 1', temperature: 30 })])
      );
    });

    it('should handle validation error with no modified cables', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);
      const mockShowToast = jest.spyOn(Helper, 'showToast').mockImplementation(() => {});

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(true), // Validation error
          saveEditData: mockSaveEditData,
        },
      });

      bulkEditFacadeStub.modifiedCableIdsSignal.set([]);
      bulkEditFacadeStub.bulkCablesSignal.set([]);

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockShowToast).toHaveBeenCalledWith('bulkedit.common.validation.applyCanceledDueToValidationError');
      expect(bulkEditFacadeStub.batchApplyCables).not.toHaveBeenCalled();
    });
  });
});
