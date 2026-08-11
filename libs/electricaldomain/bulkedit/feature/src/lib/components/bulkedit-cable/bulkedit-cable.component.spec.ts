import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditFacade,
  BulkEditFilterProviderService,
  DisplayableViewCable,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { CableFacade, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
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

  describe('Soil Thermal Resistivity', () => {
    it('should display BICC and Ground thermal resistivity columns independently', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc',
          name: 'Cable BICC',
          installationMethod: { id: 101 },
          inGroundProperties: { soilThermalResistivity: 1.2 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: true,
            standardInGroundThermalResistivityAvailable: false,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground',
          name: 'Cable Ground',
          installationMethod: { id: 202 },
          inGroundProperties: { soilThermalResistivity: 1.5 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: true,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-air',
          name: 'Cable Air',
          installationMethod: { id: 303 },
          displayableInGroundProperties: {
            depthOfLayAvailable: false,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: false,
          },
          cableThermalSettingsDisplayName: { isInGround: false },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-bicc': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [{ value: 101, description: 'BICC buried', isBicc: true, isInGround: true }],
              },
            },
            inGroundProperties: {
              showSoilResistivityDropDown: false,
              soilThermalResistivity: { available: true },
            },
          },
        },
        'cable-ground': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [{ value: 202, description: 'In ducts', isBicc: false, isInGround: true }],
              },
            },
            inGroundProperties: {
              showSoilResistivityDropDown: true,
              soilThermalResistivity: { available: true },
            },
          },
        },
        'cable-air': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [
                  { value: 303, description: 'On wall', isBicc: false, isInGround: false, isInAir: true },
                ],
              },
            },
          },
        },
      } as any);

      fixture.detectChanges();

      const biccColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'biccThermalResistivity');
      const groundColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'groundThermalResistivity');

      expect(biccColumn).toBeDefined();
      expect(groundColumn).toBeDefined();
      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBeTruthy();
      expect(component.gridDataSource()[0].groundThermalResistivityAvailable).toBeFalsy();
      expect(component.gridDataSource()[1].biccThermalResistivityAvailable).toBeFalsy();
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBeTruthy();
      expect(component.gridDataSource()[2].biccThermalResistivityAvailable).toBeFalsy();
      expect(component.gridDataSource()[2].groundThermalResistivityAvailable).toBeFalsy();
    });

    it('should fall back to underground display flags when installation method metadata is not loaded yet', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc-fallback',
          name: 'Cable BICC Fallback',
          installationMethod: { id: 404 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: true,
            standardInGroundThermalResistivityAvailable: false,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground-fallback',
          name: 'Cable Ground Fallback',
          installationMethod: { id: 505 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: true,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({} as any);

      fixture.detectChanges();
      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBeTruthy();
      expect(component.gridDataSource()[0].groundThermalResistivityAvailable).toBeFalsy();
      expect(component.gridDataSource()[1].biccThermalResistivityAvailable).toBeFalsy();
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBeTruthy();
    });

    it('should keep thermal availability and values when row options load without installation method metadata flags', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc-fallback-loaded',
          name: 'Cable BICC Fallback Loaded',
          installationMethod: { id: 601 },
          inGroundProperties: { soilThermalResistivity: 1.1 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: true,
            standardInGroundThermalResistivityAvailable: false,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground-fallback-loaded',
          name: 'Cable Ground Fallback Loaded',
          installationMethod: { id: 602 },
          inGroundProperties: { soilThermalResistivity: 2.0 },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: true,
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-bicc-fallback-loaded': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [{ value: 601, description: 'BICC fallback without metadata' }],
              },
            },
          },
        },
        'cable-ground-fallback-loaded': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [{ value: 602, description: 'Ground fallback without metadata' }],
              },
            },
          },
        },
      } as any);

      fixture.detectChanges();

      const biccColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'biccThermalResistivity');
      const groundColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'groundThermalResistivity');

      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBeTruthy();
      expect(component.gridDataSource()[0].biccThermalResistivity).toBe(1.1);
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBeTruthy();
      expect(component.gridDataSource()[1].groundThermalResistivity).toBe(2.0);
      expect(biccColumn).toBeDefined();
      expect(groundColumn).toBeDefined();
    });

    it('should map BICC thermal resistivity edits to the shared in-ground patch field', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc',
          name: 'Cable BICC',
          inGroundProperties: { soilThermalResistivity: 1.2 },
          displayableInGroundProperties: { biccInGroundThermalResistivityAvailable: true },
        },
      ] as any);

      component.onRowUpdating({
        key: 'cable-bicc',
        newData: { biccThermalResistivity: 2.1 },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-bicc' })],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.1 }),
        })
      );
    });

    it('should map Ground thermal resistivity edits to the shared in-ground patch field', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-ground',
          name: 'Cable Ground',
          inGroundProperties: { soilThermalResistivity: 1.5 },
          displayableInGroundProperties: { standardInGroundThermalResistivityAvailable: true },
        },
      ] as any);

      component.onRowUpdating({
        key: 'cable-ground',
        newData: { groundThermalResistivity: 2.5 },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-ground' })],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.5 }),
        })
      );
    });

    it('should propagate Ground thermal resistivity in multi-edit using row-specific installation method options', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-ground-1',
          name: 'Cable Ground 1',
          installationMethod: { id: 201 },
          cableThermalSettingsDisplayName: { isInGround: true },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: true,
          },
          inGroundProperties: { soilThermalResistivity: 1.2 },
        },
        {
          id: 'cable-ground-2',
          name: 'Cable Ground 2',
          installationMethod: { id: 202 },
          cableThermalSettingsDisplayName: { isInGround: true },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: false,
            standardInGroundThermalResistivityAvailable: true,
          },
          inGroundProperties: { soilThermalResistivity: 1.5 },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-ground-1': {
          loading: false,
          options: {
            installationMethod: {
              id: { availableOptions: [{ value: 201, description: 'Ground 1', isInGround: true, isBicc: false }] },
            },
          },
        },
        'cable-ground-2': {
          loading: false,
          options: {
            installationMethod: {
              id: { availableOptions: [{ value: 202, description: 'Ground 2', isInGround: true, isBicc: false }] },
            },
          },
        },
      } as any);

      component.selectedRowKeys.set(['cable-ground-1', 'cable-ground-2']);

      component.onRowUpdating({
        key: 'cable-ground-1',
        newData: { groundThermalResistivity: 2.0 },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-ground-1' }), expect.objectContaining({ id: 'cable-ground-2' })],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.0 }),
        })
      );
    });

    it('should propagate BICC thermal resistivity in multi-edit using row-specific installation method options', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc-1',
          name: 'Cable BICC 1',
          installationMethod: { id: 301 },
          cableThermalSettingsDisplayName: { isInGround: true },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: true,
            standardInGroundThermalResistivityAvailable: false,
          },
          inGroundProperties: { soilThermalResistivity: 1.2 },
        },
        {
          id: 'cable-bicc-2',
          name: 'Cable BICC 2',
          installationMethod: { id: 302 },
          cableThermalSettingsDisplayName: { isInGround: false },
          displayableInGroundProperties: {
            depthOfLayAvailable: true,
            biccInGroundThermalResistivityAvailable: true,
            standardInGroundThermalResistivityAvailable: false,
          },
          inGroundProperties: { soilThermalResistivity: 1.5 },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-bicc-1': {
          loading: false,
          options: {
            installationMethod: {
              id: { availableOptions: [{ value: 301, description: 'BICC 1', isInGround: true, isBicc: true }] },
            },
          },
        },
        'cable-bicc-2': {
          loading: false,
          options: {
            installationMethod: {
              id: { availableOptions: [{ value: 302, description: 'BICC 2', isInGround: true, isBicc: true }] },
            },
          },
        },
      } as any);

      component.selectedRowKeys.set(['cable-bicc-1', 'cable-bicc-2']);

      component.onRowUpdating({
        key: 'cable-bicc-1',
        newData: { biccThermalResistivity: 2.3 },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-bicc-1' }), expect.objectContaining({ id: 'cable-bicc-2' })],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.3 }),
        })
      );
    });

    it('should enforce the BICC thermal resistivity range validation', () => {
      const biccColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'biccThermalResistivity');
      const validationRule = biccColumn?.validationRules?.[0];
      const ruleState = { message: '' };

      const isValid = validationRule?.validationCallback({
        data: {
          biccThermalResistivityAvailable: true,
          biccThermalResistivityValidation: {
            minValue: 0.8,
            minValueInclusive: true,
            maxValue: 2.5,
            maxValueInclusive: true,
          },
        },
        value: 3.0,
        rule: ruleState,
      });

      expect(isValid).toBeFalsy();
      expect(ruleState.message).toContain('2.5');
    });

    it('should keep the Ground editor as a lookup backed combo box', () => {
      const dataSourceSpy = jest
        .spyOn<any, any>(component as any, 'createSoilThermalResistivityCustomStore')
        .mockReturnValue([{ value: 1.5, description: '1.5' }]);

      const event: any = {
        parentType: 'dataRow',
        dataField: 'groundThermalResistivity',
        row: {
          data: {
            id: 'cable-ground',
            groundThermalResistivityAvailable: true,
            groundThermalResistivity: 1.5,
          },
        },
        editorOptions: {},
      };

      component.onEditorPreparing(event);

      expect(dataSourceSpy).toHaveBeenCalledWith('cable-ground', 1.5, 1.5);
      expect(event.cancel).toBeUndefined();
      expect(event.editorOptions.dataSource).toEqual([{ value: 1.5, description: '1.5' }]);
      expect(event.editorOptions.searchEnabled).toBeTruthy();
    });

    it('should cancel Ground editing when the Ground thermal resistivity is unavailable', () => {
      const event: any = {
        parentType: 'dataRow',
        dataField: 'groundThermalResistivity',
        row: {
          data: {
            id: 'cable-ground',
            groundThermalResistivityAvailable: false,
          },
        },
        editorOptions: {},
      };

      component.onEditorPreparing(event);

      expect(event.cancel).toBeTruthy();
    });

    it('should cancel BICC editing when the BICC thermal resistivity is unavailable', () => {
      const event: any = {
        parentType: 'dataRow',
        dataField: 'biccThermalResistivity',
        row: {
          data: {
            id: 'cable-bicc',
            biccThermalResistivityAvailable: false,
          },
        },
        editorOptions: {},
      };

      component.onEditorPreparing(event);

      expect(event.cancel).toBeTruthy();
    });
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

  describe('onRowUpdating batch update endpoint patch mapping', () => {
    beforeEach(() => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-1', name: 'Cable 1', cableType: { id: 10 } },
      ] as Partial<DisplayableViewCable>[]);
    });

    it('should patch cableType when cableTypeId changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { cableTypeId: 99 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cableType: { id: 99 } }
      );
    });

    it('should patch installationMethod when installationMethodId changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { installationMethodId: 55 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { installationMethod: { id: 55 } }
      );
    });

    it('should patch connectionType when connectionType changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { connectionType: 3 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { connectionType: 3 }
      );
    });

    it('should patch cpc when cpc changes', () => {
      component.onRowUpdating({
        key: 'cable-1',
        newData: { cpc: { cpc: 'Separate', displayableCpc: 'Separate CPC' } },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cpc: 'Separate' }
      );
    });

    it('should patch cableLength.length when length changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { length: 25.5 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cableLength: { length: 25.5 } }
      );
    });

    it('should patch cableLength design allowance fields when designAllowance changes', () => {
      const designAllowance = {
        overrideDesignAllowance: 10,
        overrideDesignAllowanceType: 1,
        shouldOverrideDesignAllowance: true,
      };

      component.onRowUpdating({ key: 'cable-1', newData: { designAllowance } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        {
          cableLength: {
            overrideDesignAllowance: 10,
            overrideDesignAllowanceType: 1,
            shouldOverrideDesignAllowance: true,
          },
        }
      );
    });

    it('should merge length and designAllowance into a single cableLength patch', () => {
      const designAllowance = {
        overrideDesignAllowance: 5,
        overrideDesignAllowanceType: 0,
        shouldOverrideDesignAllowance: false,
      };

      component.onRowUpdating({ key: 'cable-1', newData: { length: 15, designAllowance } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        {
          cableLength: {
            length: 15,
            overrideDesignAllowance: 5,
            overrideDesignAllowanceType: 0,
            shouldOverrideDesignAllowance: false,
          },
        }
      );
    });

    it('should patch cableNeutralSetting with Auto reducedNeutral when cableNeutralSettingValue is "type:0"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { cableNeutralSettingValue: 'type:0' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cableNeutralSetting: { reducedNeutral: 0, reducedNeutralSizeId: null } }
      );
    });

    it('should patch cableNeutralSetting with Manual reducedNeutral and sizeId when cableNeutralSettingValue is "size:25"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { cableNeutralSettingValue: 'size:25' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cableNeutralSetting: { reducedNeutral: 2, reducedNeutralSizeId: 25 } }
      );
    });

    it('should patch inGroundProperties.depthOfLay when depthOfLay changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { depthOfLay: 0.5 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { inGroundProperties: { depthOfLay: 0.5 } }
      );
    });

    it('should patch cableThermalSettings.temperature when temperature changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { temperature: 70 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { cableThermalSettings: { temperature: 70 } }
      );
    });

    it('should patch thermalInsulation.distance when distance changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { distance: 30 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { thermalInsulation: { distance: 30 } }
      );
    });

    it('should patch thermalInsulation.shouldOverrideCi when ciMode changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { ciMode: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { thermalInsulation: { shouldOverrideCi: true } }
      );
    });

    it('should patch thermalInsulation with shouldOverrideCi=true and overrideCi when ciOverride changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { ciOverride: 0.85 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { thermalInsulation: { shouldOverrideCi: true, overrideCi: 0.85 } }
      );
    });

    it('should patch size with isAuto=true and id=null when sizeValue is "auto"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { sizeValue: 'auto' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { size: { id: null, isAuto: true } }
      );
    });

    it('should patch size with specific id and isAuto=false when sizeValue is "id:7"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { sizeValue: 'id:7' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { size: { id: 7, isAuto: false } }
      );
    });

    it('should patch earthFaultDisconnectionTime with Auto mode when earthFaultValue is "auto"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { earthFaultValue: 'auto' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { earthFaultDisconnectionTime: { maxDisconnectionTimeMode: 1, disconnectionTime: null } }
      );
    });

    it('should patch earthFaultDisconnectionTime with Fixed mode and time when earthFaultValue is "fixed:0.4"', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { earthFaultValue: 'fixed:0.4' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { earthFaultDisconnectionTime: { maxDisconnectionTimeMode: 2, disconnectionTime: 0.4 } }
      );
    });

    it('should patch concealedInCeilingsOrFloors compliance rule when compliesTo5226201Or5226204 changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { compliesTo5226201Or5226204: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { complianceRules: { concealedInCeilingsOrFloorsComplianceRule: { compliesTo5226201Or5226204: true } } }
      );
    });

    it('should patch concealedInWallsOrPartitions compliance rule when compliesTo5226202Or5226203 changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { compliesTo5226202Or5226203: false } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { complianceRules: { concealedInWallsOrPartitionsComplianceRule: { compliesTo5226202Or5226203: false } } }
      );
    });

    it('should patch concealedInWallsOrPartitions with compliesTo5226204 when compliesTo5226204 changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { compliesTo5226204: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { complianceRules: { concealedInWallsOrPartitionsComplianceRule: { compliesTo5226204: true } } }
      );
    });

    it('should merge both walls/partitions compliance fields into one patch object when both change', () => {
      component.onRowUpdating({
        key: 'cable-1',
        newData: { compliesTo5226202Or5226203: true, compliesTo5226204: false },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        {
          complianceRules: {
            concealedInWallsOrPartitionsComplianceRule: { compliesTo5226202Or5226203: true, compliesTo5226204: false },
          },
        }
      );
    });

    it('should patch euroClassification.ec when euroClassification changes', () => {
      component.onRowUpdating({
        key: 'cable-1',
        newData: { euroClassification: { ec: 'B2ca', displayValue: 'B2ca' } },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { euroClassification: 'B2ca' }
      );
    });

    it('should patch euroClassification to null when euroClassification is set to null', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { euroClassification: null } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { euroClassification: null }
      );
    });

    it('should patch configuration when configurationValue changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { configurationValue: 5 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { configuration: 5 }
      );
    });

    it('should patch conduitTrunkingMaterial when conduitTrunkingMaterialValue changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { conduitTrunkingMaterialValue: 3 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { conduitTrunkingMaterial: 3 }
      );
    });

    it('should patch parallelCablesSettings.noInParallel when noInParallel changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { noInParallel: 3 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { parallelCablesSettings: { noInParallel: 3 } }
      );
    });

    it('should patch parallelCablesSettings.isSpacedMoreThanTwo when isSpacedMoreThanTwo changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { isSpacedMoreThanTwo: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { parallelCablesSettings: { isSpacedMoreThanTwo: true } }
      );
    });

    it('should merge noInParallel and isSpacedMoreThanTwo into one parallelCablesSettings patch', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { noInParallel: 2, isSpacedMoreThanTwo: false } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { parallelCablesSettings: { noInParallel: 2, isSpacedMoreThanTwo: false } }
      );
    });

    it('should patch groupedCablesSettings.noInGroup when noInGroup changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { noInGroup: 4 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { groupedCablesSettings: { noInGroup: 4 } }
      );
    });

    it('should patch groupedCablesSettings.groupingArrangement when groupingArrangementValue changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { groupingArrangementValue: 2 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { groupedCablesSettings: { groupingArrangement: 2 } }
      );
    });

    it('should patch groupedCablesSettings.noOfSupports when noOfSupports changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { noOfSupports: 6 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { groupedCablesSettings: { noOfSupports: 6 } }
      );
    });

    it('should patch groupedCablesSettings.spacing when spacing changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { spacing: 1 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { groupedCablesSettings: { spacing: 1 } }
      );
    });

    it('should merge all grouped cable settings into one groupedCablesSettings patch', () => {
      component.onRowUpdating({
        key: 'cable-1',
        newData: { noInGroup: 3, groupingArrangementValue: 1, noOfSupports: 4, spacing: 2 },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-1' })],
        { groupedCablesSettings: { noInGroup: 3, groupingArrangement: 1, noOfSupports: 4, spacing: 2 } }
      );
    });

    it('should not call batchUpdateCables and only update local state when name changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { name: 'New Name' } });

      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalled();
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-1',
        expect.objectContaining({ name: 'New Name' })
      );
    });

    it('should not call batchUpdateCables and only update local state when description changes', () => {
      component.onRowUpdating({ key: 'cable-1', newData: { description: 'New Description' } });

      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalled();
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-1',
        expect.objectContaining({ description: 'New Description' })
      );
    });

    it('should not call batchUpdateCables when newData has no patchable fields', () => {
      component.onRowUpdating({ key: 'cable-1', newData: {} });

      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalled();
    });

    it('should not call batchUpdateCables when cableId is absent', () => {
      component.onRowUpdating({ key: '', newData: { cableTypeId: 5 } });

      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalled();
    });
  });

  describe('onRowUpdating - multi-edit skipping based on availability flags', () => {
    it('should skip cables where neutral setting is unavailable during cableNeutralSettingValue multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', cableNeutralSettingDisplayName: { available: true } },
        { id: 'cable-ineligible', cableNeutralSettingDisplayName: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { cableNeutralSettingValue: 'type:0' } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where depthOfLay is unavailable during depthOfLay multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableInGroundProperties: { depthOfLayAvailable: true } },
        { id: 'cable-ineligible', displayableInGroundProperties: { depthOfLayAvailable: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { depthOfLay: 0.8 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where thermal settings is unavailable during temperature multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', cableThermalSettingsDisplayName: { available: true } },
        { id: 'cable-ineligible', cableThermalSettingsDisplayName: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { temperature: 70 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where thermal insulation is unavailable during distance multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableCableThermalInsulation: { available: true } },
        { id: 'cable-ineligible', displayableCableThermalInsulation: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { distance: 50 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where thermal insulation is unavailable during ciMode multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableCableThermalInsulation: { available: true } },
        { id: 'cable-ineligible', displayableCableThermalInsulation: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { ciMode: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where ceilings/floors compliance is unavailable during compliesTo5226201Or5226204 multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableComplianceRules: { availableInCeilingsOrFloors: true } },
        { id: 'cable-ineligible', displayableComplianceRules: { availableInCeilingsOrFloors: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { compliesTo5226201Or5226204: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where walls/partitions compliance is unavailable during compliesTo5226202Or5226203 multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableComplianceRules: { availableInWallsOrPartitions: true } },
        { id: 'cable-ineligible', displayableComplianceRules: { availableInWallsOrPartitions: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { compliesTo5226202Or5226203: false } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where configuration is unavailable during configurationValue multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableConfiguration: { available: true } },
        { id: 'cable-ineligible', displayableConfiguration: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { configurationValue: 3 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where conduit/trunking is unavailable during conduitTrunkingMaterialValue multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableConduitTrunkingMaterial: { available: true } },
        { id: 'cable-ineligible', displayableConduitTrunkingMaterial: { available: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { conduitTrunkingMaterialValue: 2 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where isSpacedMoreThanTwo is unavailable during isSpacedMoreThanTwo multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableParallelCablesSettings: { isSpacedMoreThanTwoAvailable: true } },
        { id: 'cable-ineligible', displayableParallelCablesSettings: { isSpacedMoreThanTwoAvailable: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { isSpacedMoreThanTwo: true } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where groupingArrangement is unavailable during groupingArrangementValue multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableGroupedCablesSettings: { groupingArrangementAvailable: true } },
        { id: 'cable-ineligible', displayableGroupedCablesSettings: { groupingArrangementAvailable: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { groupingArrangementValue: 1 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where noOfSupports is unavailable during noOfSupports multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableGroupedCablesSettings: { noOfSupportsAvailable: true } },
        { id: 'cable-ineligible', displayableGroupedCablesSettings: { noOfSupportsAvailable: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { noOfSupports: 4 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });

    it('should skip cables where spacing is unavailable during spacing multi-edit', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-eligible', displayableGroupedCablesSettings: { spacingModeSelectionAvailable: true } },
        { id: 'cable-ineligible', displayableGroupedCablesSettings: { spacingModeSelectionAvailable: false } },
      ] as Partial<DisplayableViewCable>[]);

      component.selectedRowKeys.set(['cable-eligible', 'cable-ineligible']);
      component.onRowUpdating({ key: 'cable-eligible', newData: { spacing: 3 } });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-eligible' })],
        expect.anything()
      );
      expect(bulkEditFacadeStub.batchUpdateCables).not.toHaveBeenCalledWith(
        'test-project-id',
        expect.arrayContaining([expect.objectContaining({ id: 'cable-ineligible' })]),
        expect.anything()
      );
    });
  });

  describe('Neutral Size Conductor', () => {
    it('should resolve the display text from row options when cableNeutralSettingValue is updated', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-neutral-1',
          name: 'Cable Neutral 1',
          cableNeutralSettingDisplayName: {
            available: true,
            reducedNeutralDisplayName: 'Auto',
          },
          cableNeutralSetting: {
            reducedNeutral: ReducedNeutral.Auto,
            reducedNeutralSizeId: null,
          },
          displayableCableCalculation: {
            calculatedNeutralSizeDisplayName: '16 mm²',
          },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-neutral-1': {
          loading: false,
          options: {
            cableNeutralSetting: {
              calculatedNeutralSize: 16,
              reducedNeutral: {
                availableOptions: [
                  { value: ReducedNeutral.Auto, displayValue: 'Auto', available: true },
                  { value: ReducedNeutral.Double, displayValue: 'Double', available: true },
                ],
              },
              reducedNeutralSizeId: {
                availableOptions: [
                  { value: 101, displayValue: '10 mm²', available: true },
                  { value: 102, displayValue: '25 mm²', available: true },
                ],
              },
            },
          },
        },
      } as any);

      fixture.detectChanges();

      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      expect(neutralColumn).toBeDefined();

      // Default display text before edit
      const defaultDisplay = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-neutral-1',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: `type:${ReducedNeutral.Auto}`,
        cableNeutralSettingDisplay: 'Auto (16 mm²)',
        calculatedNeutralSizeDisplay: '16 mm²',
      } as any);
      expect(defaultDisplay).toBe('Auto (16 mm²)');

      // Updated display text after editing to a manual size (before backend reloads)
      const updatedDisplay = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-neutral-1',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: 'size:102',
        cableNeutralSettingDisplay: 'Auto (16 mm²)',
        calculatedNeutralSizeDisplay: '16 mm²',
      } as any);
      expect(updatedDisplay).toBe('25 mm²');
    });

    it('should propagate Neutral Size Conductor edits in multi-edit mode', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-neutral-1',
          name: 'Cable Neutral 1',
          cableNeutralSettingDisplayName: { available: true },
          cableNeutralSetting: { reducedNeutral: ReducedNeutral.Auto, reducedNeutralSizeId: null },
        },
        {
          id: 'cable-neutral-2',
          name: 'Cable Neutral 2',
          cableNeutralSettingDisplayName: { available: true },
          cableNeutralSetting: { reducedNeutral: ReducedNeutral.Auto, reducedNeutralSizeId: null },
        },
      ] as any);

      component.selectedRowKeys.set(['cable-neutral-1', 'cable-neutral-2']);

      component.onRowUpdating({
        key: 'cable-neutral-1',
        newData: { cableNeutralSettingValue: 'size:102' },
      });

      expect(bulkEditFacadeStub.batchUpdateCables).toHaveBeenCalledWith(
        'test-project-id',
        [expect.objectContaining({ id: 'cable-neutral-1' }), expect.objectContaining({ id: 'cable-neutral-2' })],
        expect.objectContaining({
          cableNeutralSetting: {
            reducedNeutral: ReducedNeutral.Manual,
            reducedNeutralSizeId: 102,
          },
        })
      );
    });

    it('should fall back to Auto label or cableNeutralSettingDisplay when rowOptionsSignal has no entry for the row', () => {
      bulkEditFacadeStub.rowOptionsSignal.set({} as any);

      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      // 1. Falls through to final fallback when no options exist for the row
      const autoResult = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-no-options',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: `type:${ReducedNeutral.Auto}`,
        cableNeutralSettingDisplay: 'Auto (16 mm²)',
        calculatedNeutralSizeDisplay: '16 mm²',
      } as any);
      expect(autoResult).toBe('Auto (16 mm²)');

      // 2. Falls through to final fallback when no options exist and value is non-Auto
      const manualResult = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-no-options',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: 'size:102',
        cableNeutralSettingDisplay: '25 mm² Backend Display',
        calculatedNeutralSizeDisplay: '16 mm²',
      } as any);
      expect(manualResult).toBe('25 mm² Backend Display');
    });

    it('should skip option lookup and use fallbacks when cableId is missing or undefined', () => {
      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      // 1. Final fallback without an id
      const autoResult = neutralColumn?.calculateDisplayValue?.({
        id: undefined,
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: `type:${ReducedNeutral.Auto}`,
        cableNeutralSettingDisplay: 'Auto',
        calculatedNeutralSizeDisplay: '10 mm²',
      } as any);
      expect(autoResult).toBe('Auto');

      // 2. Final fallback without an id for non-Auto value
      const manualResult = neutralColumn?.calculateDisplayValue?.({
        id: undefined,
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: 'size:102',
        cableNeutralSettingDisplay: 'Existing Backend Display',
      } as any);
      expect(manualResult).toBe('Existing Backend Display');
    });

    it('should return cableNeutralSettingDisplay when compositeValue is non-Auto and no matching option is found', () => {
      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-unmatched': {
          loading: false,
          options: {
            cableNeutralSetting: {
              reducedNeutral: { availableOptions: [] },
              reducedNeutralSizeId: {
                availableOptions: [{ value: 101, displayValue: '10 mm²', available: true }],
              },
            },
          },
        },
      } as any);

      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      // compositeValue 'size:999' does not exist in availableOptions (only 101 exists)
      const displayResult = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-unmatched',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: 'size:999',
        cableNeutralSettingDisplay: 'Unmatched Backend Display',
      } as any);

      expect(displayResult).toBe('Unmatched Backend Display');
    });

    it('should return doubleOpt.displayValue when cableNeutralSettingValue is ReducedNeutral.Double ("type:1")', () => {
      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-double': {
          loading: false,
          options: {
            cableNeutralSetting: {
              reducedNeutral: {
                availableOptions: [
                  { value: ReducedNeutral.Auto, displayValue: 'Auto', available: true },
                  { value: ReducedNeutral.Double, displayValue: 'Double', available: true },
                ],
              },
              reducedNeutralSizeId: { availableOptions: [] },
            },
          },
        },
      } as any);

      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      const doubleResult = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-double',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: `type:${ReducedNeutral.Double}`,
        cableNeutralSettingDisplay: 'Double',
      } as any);

      expect(doubleResult).toBe('Double');
    });

    it('should fall through to manual size lookup and return fallback when ReducedNeutral.Double option is not found', () => {
      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-double-missing': {
          loading: false,
          options: {
            cableNeutralSetting: {
              reducedNeutral: {
                // Lacks a Double entry in availableOptions
                availableOptions: [{ value: ReducedNeutral.Auto, displayValue: 'Auto', available: true }],
              },
              reducedNeutralSizeId: { availableOptions: [] },
            },
          },
        },
      } as any);

      const neutralColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'cableNeutralSettingValue');

      const fallthroughResult = neutralColumn?.calculateDisplayValue?.({
        id: 'cable-double-missing',
        cableNeutralSettingAvailable: true,
        cableNeutralSettingValue: `type:${ReducedNeutral.Double}`,
        cableNeutralSettingDisplay: 'Fallback Double Backend Display',
      } as any);

      expect(fallthroughResult).toBe('Fallback Double Backend Display');
    });
  });
});
