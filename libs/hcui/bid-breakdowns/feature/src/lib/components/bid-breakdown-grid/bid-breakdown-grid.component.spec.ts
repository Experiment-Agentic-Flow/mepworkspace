import { signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';
import { BidBreakdownGridComponent } from './bid-breakdown-grid.component';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';

jest.unmock('./bid-breakdown-grid.component');

class MockBidBreakdownGridConfig {
  getDefaultView = jest.fn(
    (): View => ({
      id: 'bid-breakdown-default',
      name: 'All Columns',
      gridConfig: null,
      isDefaultView: true,
    })
  );

  getGridOptions = jest.fn(
    (
      messageTemplate?: TemplateRef<unknown>,
      downloadTemplate?: TemplateRef<unknown>,
      viewSelectorTemplate?: TemplateRef<unknown>,
      viewOptionsTemplate?: TemplateRef<unknown>,
      customLoad?: () => Promise<unknown>,
      customSave?: (state: unknown) => void
    ) =>
      ({
        keyExpr: 'description',
        columns: [],
        stateStoring:
          customLoad && customSave
            ? { enabled: true, type: 'custom', customLoad, customSave }
            : { enabled: false, type: 'custom' },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: true,
          showColumnPicker: true,
          items: [downloadTemplate, viewSelectorTemplate, viewOptionsTemplate],
        },
        noDataInfoGraphic: {
          imageSrc: '',
          title: '',
          message: '',
          messageTemplate,
          showOnlyOnInitialLoad: false,
        },
      }) as unknown as MEPGridOptions
  );
}

describe('BidBreakdownGridComponent', () => {
  let component: BidBreakdownGridComponent;
  let fixture: ComponentFixture<BidBreakdownGridComponent>;
  let mockGridConfig: MockBidBreakdownGridConfig;
  let mockExportService: BidBreakdownExportService;
  let mockEstimatesApi: EstimatesApi;
  let mockBidBreakdownFacade: BidBreakdownFacade;
  let mockGridViewsApi: GridViewsApi;
  let mockToastService: MepToastService;
  let mockTranslocoService: TranslocoService;

  let selectedViewSignal = signal<View | null>(null);
  let isGridViewUpdatedSignal = signal(false);
  let isGridEditedSignal = signal(false);
  let appSettingsGroupExists$: Subject<boolean>;

  const mockBidBreakdownViewData: BidBreakdownView[] = [
    {
      description: 'Test Item',
      total: 1000,
      totalPerQty: 10,
      quantity: 100,
      totalMaterialAndLabor: 800,
      material: 500,
      totalLaborHrs: 10,
      totalLabor: 300,
      labor: 250,
      laborHrs: 8,
      laborFact: 25,
      laborFactHrs: 1,
      indLabor: 25,
      indLaborHrs: 1,
      equipment: 50,
      genExp: 50,
      subcontractors: 0,
      quotes: 0,
      adjustments: 0,
      overhead: 50,
      markup: 100,
      materialPerQty: 5,
      totalLaborPerQty: 3,
      totalMaterialAndLaborPerQty: 8,
      equipmentPerQty: 0.5,
      genExpPerQty: 0.5,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0.5,
      markupPerQty: 1,
      adjustmentsPerQty: 0,
    },
  ];

  const createMockGrid = () => {
    const state = jest.fn();
    return {
      state,
      grid: {
        dxGrid: {
          instance: {
            state,
          },
        },
      },
    };
  };

  const setMepGridSignalValue = (grid: { dxGrid: { instance: { state: jest.Mock } } } | undefined) => {
    Object.defineProperty(component, 'mepGrid', {
      value: () => grid,
      configurable: true,
    });
  };

  beforeEach(async () => {
    selectedViewSignal = signal<View | null>(null);
    isGridViewUpdatedSignal = signal(false);
    isGridEditedSignal = signal(false);
    appSettingsGroupExists$ = new Subject<boolean>();

    mockExportService = MockService(BidBreakdownExportService, {
      exportGrid: jest.fn().mockResolvedValue(undefined),
    });

    mockEstimatesApi = MockService(EstimatesApi, {
      selectedEstimate: signal({ id: '1', name: 'Test Estimate' } as Estimate),
    });

    mockBidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: signal({ name: 'Test Breakdown' } as BidBreakdownDefinition),
    });

    mockGridViewsApi = {
      setDefaultView: jest.fn(),
      isApplicationSettingsGroupExists$: appSettingsGroupExists$,
      isGridViewUpdated$: appSettingsGroupExists$.asObservable(),
      isGridViewUpdated: isGridViewUpdatedSignal,
      selectedView$: appSettingsGroupExists$.asObservable(),
      selectedView: selectedViewSignal,
      getAllMepGridViews: jest.fn(),
      saveMepGridView: jest.fn(),
      updateMepGridView: jest.fn(),
      setSelectedView: jest.fn((view: View) => selectedViewSignal.set(view)),
      checkApplicationSettingsGroupExists: jest.fn(),
      setIsGridUpdated: jest.fn((isUpdated: boolean) => isGridViewUpdatedSignal.set(isUpdated)),
      loadSelectedViewGridConfig: jest.fn().mockResolvedValue(null),
      isGridEdited: isGridEditedSignal,
      setGridEdited: jest.fn((isEdited: boolean) => isGridEditedSignal.set(isEdited)),
    } as unknown as GridViewsApi;

    mockToastService = MockService(MepToastService, {
      success: jest.fn(),
    });

    mockTranslocoService = MockService(TranslocoService, {
      translate: jest.fn().mockReturnValue('View updated'),
    });

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: BidBreakdownExportService, useValue: mockExportService },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: BidBreakdownFacade, useValue: mockBidBreakdownFacade },
        { provide: GridViewsApi, useValue: mockGridViewsApi },
        { provide: MepToastService, useValue: mockToastService },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    })
      .overrideComponent(BidBreakdownGridComponent, {
        set: {
          template: '<div></div>',
          providers: [{ provide: BidBreakdownGridConfig, useClass: MockBidBreakdownGridConfig }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(
      BidBreakdownGridConfig
    ) as unknown as MockBidBreakdownGridConfig;

    fixture.componentRef.setInput('data', mockBidBreakdownViewData);
    component.ngOnInit();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize grid options and bind datasource', () => {
      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownViewData);
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.stateStoring?.type).toBe('custom');
    });

    it('should pass templates and grid view callbacks to grid config', async () => {
      const configCall = mockGridConfig.getGridOptions.mock.calls[0];

      expect(configCall).toHaveLength(6);

      const loadedConfig = await configCall[4]();
      configCall[5]({ id: 'grid-state' });

      expect(loadedConfig).toBeNull();
      expect(mockGridViewsApi.loadSelectedViewGridConfig).toHaveBeenCalled();
      expect(component.currentGridState()).toEqual({ id: 'grid-state' });
    });

    it('should initialize grid views and load saved views when app settings group exists', () => {
      appSettingsGroupExists$.next(true);

      expect(mockGridViewsApi.setDefaultView).toHaveBeenCalledWith(mockGridConfig.getDefaultView());
      expect(mockGridViewsApi.checkApplicationSettingsGroupExists).toHaveBeenCalled();
      expect(mockGridViewsApi.getAllMepGridViews).toHaveBeenCalled();
    });

    it('should set default view when app settings group does not exist', () => {
      appSettingsGroupExists$.next(false);

      expect(mockGridViewsApi.setSelectedView).toHaveBeenCalledWith(mockGridConfig.getDefaultView());
      expect(mockGridViewsApi.getAllMepGridViews).not.toHaveBeenCalled();
    });

    it('should set grid edited true when columns change and not applying view', () => {
      component.gridOptions.onOptionChanged?.({ name: 'columns' } as any);

      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(true);
    });

    it('should not set grid edited when columns change while applying a view', () => {
      const internalComponent = component as unknown as { isApplyingView: boolean };
      internalComponent.isApplyingView = true;

      component.gridOptions.onOptionChanged?.({ name: 'columns' } as any);

      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalledWith(true);
    });

    it('should set applying view false on content ready', () => {
      const internalComponent = component as unknown as { isApplyingView: boolean };
      internalComponent.isApplyingView = true;

      component.gridOptions.onContentReady?.({} as any);

      expect(internalComponent.isApplyingView).toBe(false);
    });
  });

  describe('view actions', () => {
    it('should save current grid state for non-default selected view', () => {
      const selectedView: View = {
        id: 'view-1',
        name: 'Custom View',
        gridConfig: { columns: [] },
        isDefaultView: false,
        inactiveColumnsInfo: ['total'],
      };
      selectedViewSignal.set(selectedView);
      component.currentGridState.set({ columns: ['description'] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateMepGridView).toHaveBeenCalledWith('view-1', 'Value', {
        gridConfig: { columns: ['description'] },
        inactiveColumnsInfo: ['total'],
      });
    });

    it('should not save view changes when selected view is default', () => {
      selectedViewSignal.set({
        id: 'default-view',
        name: 'All Columns',
        gridConfig: null,
        isDefaultView: true,
      });
      component.currentGridState.set({ columns: [] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateMepGridView).not.toHaveBeenCalled();
    });

    it('should not save view changes when current grid state is null', () => {
      selectedViewSignal.set({
        id: 'view-3',
        name: 'Custom View',
        gridConfig: null,
        isDefaultView: false,
      });
      component.currentGridState.set(null);

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateMepGridView).not.toHaveBeenCalled();
    });

    it('should save view changes with empty inactive columns when not provided', () => {
      selectedViewSignal.set({
        id: 'view-no-inactive-columns',
        name: 'Custom View',
        gridConfig: { columns: [] },
        isDefaultView: false,
      });
      component.currentGridState.set({ columns: ['description'] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateMepGridView).toHaveBeenCalledWith('view-no-inactive-columns', 'Value', {
        gridConfig: { columns: ['description'] },
        inactiveColumnsInfo: [],
      });
    });

    it('should discard view changes by applying selected view state to grid', () => {
      const selectedView: View = {
        id: 'view-2',
        name: 'Saved View',
        gridConfig: { columns: [{ dataField: 'description' }] },
        isDefaultView: false,
      };
      const mockGrid = createMockGrid();

      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set(selectedView);
      fixture.detectChanges();

      component.onDiscardViewChanges();

      expect(mockGrid.state).toHaveBeenCalledWith(selectedView.gridConfig);
      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
    });

    it('should discard view changes with null state when selected view has no grid config', () => {
      const selectedView: View = {
        id: 'view-null-state',
        name: 'Saved View',
        gridConfig: undefined as unknown as View['gridConfig'],
        isDefaultView: false,
      };
      const mockGrid = createMockGrid();

      setMepGridSignalValue(mockGrid.grid);
      selectedViewSignal.set(selectedView);
      fixture.detectChanges();

      component.onDiscardViewChanges();

      expect(mockGrid.state).toHaveBeenCalledWith(null);
    });

    it('should not discard view changes when selected view is missing', () => {
      const applyViewToGridSpy = jest.spyOn(component as any, 'applyViewToGrid');

      selectedViewSignal.set(null);
      setMepGridSignalValue(undefined);

      component.onDiscardViewChanges();

      expect(applyViewToGridSpy).not.toHaveBeenCalled();
    });
  });

  describe('constructor effects', () => {
    it('should not reapply unchanged selected view to same grid instance', () => {
      const sharedConfig = { columns: [{ dataField: 'labor' }] };
      const mockGrid = createMockGrid();

      setMepGridSignalValue(mockGrid.grid);

      selectedViewSignal.set({
        id: 'view-4',
        name: 'Labor View',
        gridConfig: sharedConfig,
        isDefaultView: false,
      });
      fixture.detectChanges();
      mockGrid.state.mockClear();

      selectedViewSignal.set({
        id: 'view-4',
        name: 'Labor View (same state)',
        gridConfig: sharedConfig,
        isDefaultView: false,
      });
      fixture.detectChanges();

      expect(mockGrid.state).not.toHaveBeenCalled();
    });

    it('should show success toast when grid view update completes for custom view', () => {
      selectedViewSignal.set({
        id: 'view-5',
        name: 'My View',
        gridConfig: null,
        isDefaultView: false,
      });

      isGridViewUpdatedSignal.set(true);
      fixture.detectChanges();

      expect(mockTranslocoService.translate).toHaveBeenCalledWith('gridViewsFeature.createView.successMessage', {
        viewName: 'My View',
      });
      expect(mockToastService.success).toHaveBeenCalledWith('View updated');
      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
      expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false);
    });

    it('should reset updated flag without toast for default selected view', () => {
      selectedViewSignal.set({
        id: 'bid-breakdown-default',
        name: 'All Columns',
        gridConfig: null,
        isDefaultView: true,
      });

      isGridViewUpdatedSignal.set(true);
      fixture.detectChanges();

      expect(mockToastService.success).not.toHaveBeenCalled();
      expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false);
    });
  });

  describe('onExportClick', () => {
    it('should call export service when grid instance exists', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith({
        gridInstance: mockGrid.grid.dxGrid.instance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        currencySymbol: undefined,
      });
    });

    it('should not call export service when grid instance is unavailable', () => {
      setMepGridSignalValue(undefined);

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should export with empty names when estimate and bid breakdown are unavailable', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      (mockEstimatesApi.selectedEstimate as unknown as { set: (value: unknown) => void }).set(undefined);
      (mockBidBreakdownFacade.selectedBidBreakdownDefinition as unknown as { set: (value: unknown) => void }).set(
        undefined
      );

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith({
        gridInstance: mockGrid.grid.dxGrid.instance,
        estimateName: '',
        bidBreakdownName: '',
        currencySymbol: undefined,
      });
    });
  });
});