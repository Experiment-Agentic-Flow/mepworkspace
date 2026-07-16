import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BulkEditApplyService, BulkEditFacade, BulkEditFilterProviderService } from '@hcworkspace/electricaldomain/bulkedit/data-access';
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

  describe('Soil Thermal Resistivity', () => {
    it('should split thermal resistivity visibility between BICC and Ground columns', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc',
          name: 'Cable BICC',
          installationMethod: { id: 101 },
          inGroundProperties: { soilThermalResistivity: 1.2 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: true,
            groundSoilThermalResistivitySelOptionsAvailable: false
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground',
          name: 'Cable Ground',
          installationMethod: { id: 202 },
          inGroundProperties: { soilThermalResistivity: 1.5 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: true
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-air',
          name: 'Cable Air',
          installationMethod: { id: 303 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: false,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: false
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
                availableOptions: [
                  { value: 101, description: 'BICC buried', isBicc: true, isInGround: true },
                ],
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
                availableOptions: [
                  { value: 202, description: 'In ducts', isBicc: false, isInGround: true },
                ],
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

      const thermalGroup = component.gridOptions().columns.find(
        (column) => column.caption === (component as any).columnStrings.soilThermalResistivityGroup
      );
      const biccColumn = thermalGroup?.columns?.find((column) => column.dataField === 'biccThermalResistivity');
      const groundColumn = thermalGroup?.columns?.find((column) => column.dataField === 'groundThermalResistivity');

      expect(thermalGroup?.visible).toBe(true);
      expect(biccColumn?.visible).toBe(true);
      expect(groundColumn?.visible).toBe(true);
      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBe(true);
      expect(component.gridDataSource()[0].groundThermalResistivityAvailable).toBe(false);
      expect(component.gridDataSource()[1].biccThermalResistivityAvailable).toBe(false);
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBe(true);
      expect(component.gridDataSource()[2].biccThermalResistivityAvailable).toBe(false);
      expect(component.gridDataSource()[2].groundThermalResistivityAvailable).toBe(false);
    });

    it('should fall back to underground display flags when installation method metadata is not loaded yet', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc-fallback',
          name: 'Cable BICC Fallback',
          installationMethod: { id: 404 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: true,
            groundSoilThermalResistivitySelOptionsAvailable: false
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground-fallback',
          name: 'Cable Ground Fallback',
          installationMethod: { id: 505 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: true
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({} as any);

      fixture.detectChanges();
      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBe(true);
      expect(component.gridDataSource()[0].groundThermalResistivityAvailable).toBe(false);
      expect(component.gridDataSource()[1].biccThermalResistivityAvailable).toBe(false);
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBe(true);
    });

    it('should keep thermal availability and values when row options load without installation method metadata flags', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc-fallback-loaded',
          name: 'Cable BICC Fallback Loaded',
          installationMethod: { id: 601 },
          inGroundProperties: { soilThermalResistivity: 1.1 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: true,
            groundSoilThermalResistivitySelOptionsAvailable: false
          },
          cableThermalSettingsDisplayName: { isInGround: true },
        },
        {
          id: 'cable-ground-fallback-loaded',
          name: 'Cable Ground Fallback Loaded',
          installationMethod: { id: 602 },
          inGroundProperties: { soilThermalResistivity: 2.0 },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: true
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
                availableOptions: [
                  { value: 601, description: 'BICC fallback without metadata' },
                ],
              },
            },
          },
        },
        'cable-ground-fallback-loaded': {
          loading: false,
          options: {
            installationMethod: {
              id: {
                availableOptions: [
                  { value: 602, description: 'Ground fallback without metadata' },
                ],
              },
            },
          },
        },
      } as any);

      fixture.detectChanges();

      const thermalGroup = component.gridOptions().columns.find(
        (column) => column.caption === (component as any).columnStrings.soilThermalResistivityGroup
      );
      const biccColumn = thermalGroup?.columns?.find((column) => column.dataField === 'biccThermalResistivity');
      const groundColumn = thermalGroup?.columns?.find((column) => column.dataField === 'groundThermalResistivity');

      expect(component.gridDataSource()[0].biccThermalResistivityAvailable).toBe(true);
      expect(component.gridDataSource()[0].biccThermalResistivity).toBe(1.1);
      expect(component.gridDataSource()[1].groundThermalResistivityAvailable).toBe(true);
      expect(component.gridDataSource()[1].groundThermalResistivity).toBe(2.0);
      expect(thermalGroup?.visible).toBe(true);
      expect(biccColumn?.visible).toBe(true);
      expect(groundColumn?.visible).toBe(true);
    });

    it('should map BICC thermal resistivity edits to the shared in-ground patch field', () => {
      bulkEditFacadeStub.bulkCablesSignal.set([
        {
          id: 'cable-bicc',
          name: 'Cable BICC',
          inGroundProperties: { soilThermalResistivity: 1.2 },
          displayableInGroundProperties: { biccSoilThermalResistivitySelOptionsAvailable: true },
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
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-bicc',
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
          displayableInGroundProperties: { groundSoilThermalResistivitySelOptionsAvailable: true },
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
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-ground',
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
          displayableInGroundProperties:
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: true
          },
          inGroundProperties: { soilThermalResistivity: 1.2 },
        },
        {
          id: 'cable-ground-2',
          name: 'Cable Ground 2',
          installationMethod: { id: 202 },
          cableThermalSettingsDisplayName: { isInGround: true },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: false,
            groundSoilThermalResistivitySelOptionsAvailable: true
          },
          inGroundProperties: { soilThermalResistivity: 1.5 },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-ground-1': {
          loading: false,
          options: {
            installationMethod: { id: { availableOptions: [{ value: 201, description: 'Ground 1', isInGround: true, isBicc: false }] } },
          },
        },
        'cable-ground-2': {
          loading: false,
          options: {
            installationMethod: { id: { availableOptions: [{ value: 202, description: 'Ground 2', isInGround: true, isBicc: false }] } },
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
        [
          expect.objectContaining({ id: 'cable-ground-1' }),
          expect.objectContaining({ id: 'cable-ground-2' }),
        ],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.0 }),
        })
      );
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-ground-1',
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.0 }),
        })
      );
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-ground-2',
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
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: true,
            groundSoilThermalResistivitySelOptionsAvailable: false
          },
          inGroundProperties: { soilThermalResistivity: 1.2 },
        },
        {
          id: 'cable-bicc-2',
          name: 'Cable BICC 2',
          installationMethod: { id: 302 },
          cableThermalSettingsDisplayName: { isInGround: false },
          displayableInGroundProperties: 
          { 
            depthOfLayAvailable: true,
            biccSoilThermalResistivitySelOptionsAvailable: true,
            groundSoilThermalResistivitySelOptionsAvailable: false
          },
          inGroundProperties: { soilThermalResistivity: 1.5 },
        },
      ] as any);

      bulkEditFacadeStub.rowOptionsSignal.set({
        'cable-bicc-1': {
          loading: false,
          options: {
            installationMethod: { id: { availableOptions: [{ value: 301, description: 'BICC 1', isInGround: true, isBicc: true }] } },
          },
        },
        'cable-bicc-2': {
          loading: false,
          options: {
            installationMethod: { id: { availableOptions: [{ value: 302, description: 'BICC 2', isInGround: true, isBicc: true }] } },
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
        [
          expect.objectContaining({ id: 'cable-bicc-1' }),
          expect.objectContaining({ id: 'cable-bicc-2' }),
        ],
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.3 }),
        })
      );
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-bicc-1',
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.3 }),
        })
      );
      expect(bulkEditFacadeStub.updateBulkCableRow).toHaveBeenCalledWith(
        'cable-bicc-2',
        expect.objectContaining({
          inGroundProperties: expect.objectContaining({ soilThermalResistivity: 2.3 }),
        })
      );
    });

    it('should require Ground thermal resistivity when the Ground cell is available', () => {
      const thermalGroup = component.gridOptions().columns.find(
        (column) => column.caption === (component as any).columnStrings.soilThermalResistivityGroup
      );
      const groundColumn = thermalGroup?.columns?.find((column) => column.dataField === 'groundThermalResistivity');
      const validationRule = groundColumn?.validationRules?.[0];
      const ruleState = { message: '' };

      const isValid = validationRule?.validationCallback({
        data: { groundThermalResistivityAvailable: true },
        value: null,
        rule: ruleState,
      });

      expect(isValid).toBe(false);
      expect(ruleState.message).toContain('bulkedit.common.validation.required');
    });

    it('should enforce the BICC thermal resistivity range validation', () => {
      const thermalGroup = component.gridOptions().columns.find(
        (column) => column.caption === (component as any).columnStrings.soilThermalResistivityGroup
      );
      const biccColumn = thermalGroup?.columns?.find((column) => column.dataField === 'biccThermalResistivity');
      const validationRule = biccColumn?.validationRules?.[0];
      const ruleState = { message: '' };

      const isValid = validationRule?.validationCallback({
        data: 
        { 
          biccThermalResistivityAvailable: true,
          biccSoilThermalResistivityValidation: { minValue: 0.8, minValueInclusive: true, maxValue: 2.5, maxValueInclusive: true },
        },
        value: 3.0,
        rule: ruleState,
      }); 

      expect(isValid).toBe(false);
      expect(ruleState.message).toContain('2.5');
    });

    it('should keep the Ground editor as a lookup backed combo box', () => {
      const dataSourceSpy = jest.spyOn<any, any>(component as any, 'createSoilThermalResistivityCustomStore')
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
      expect(event.editorOptions.searchEnabled).toBe(true);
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

      expect(event.cancel).toBe(true);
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

      expect(event.cancel).toBe(true);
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
          hasEditData: jest.fn()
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
      await new Promise(resolve => setTimeout(resolve, 0));


      // Wait for the full apply flow to complete
      await applyPromise;

      // Assert: saveEditData was called first, then batchApplyCables after HTTP completed
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeStub.batchApplyCables).toHaveBeenCalledWith('test-project-id', [
        expect.objectContaining({ id: cableId[0], name: 'Updated Cable Name', description: 'Test description', cableType: { id: 42 } }),
        expect.objectContaining({ id: cableId[1], name: 'Updated Cable Name', description: 'Test description', cableType: { id: 42 } }),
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
          hasEditData: jest.fn()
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
          hasEditData: jest.fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(true), // After saveEditData - still has edit data = validation failed
          saveEditData: mockSaveEditData,
        },
      });

      bulkEditFacadeStub.modifiedCableIdsSignal.set(['cable-1']);
      bulkEditFacadeStub.bulkCablesSignal.set([
        { id: 'cable-1', name: 'Cable 1', temperature: -50 },
      ]);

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
          hasEditData: jest.fn()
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
      expect(bulkEditFacadeStub.batchApplyCables).toHaveBeenCalledWith('test-project-id', 
        expect.arrayContaining([
          expect.objectContaining({ id: 'cable-1', name: 'Cable 1', temperature: 30 })
        ])
      );
    });

    it('should handle validation error with no modified cables', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);
      const mockShowToast = jest.spyOn(Helper, 'showToast').mockImplementation(() => {});

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn()
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(true), // Validation error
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
