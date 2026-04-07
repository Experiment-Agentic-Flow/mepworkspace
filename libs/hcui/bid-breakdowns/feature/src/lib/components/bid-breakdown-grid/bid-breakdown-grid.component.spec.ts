import { signal, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdown, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BID_BREAKDOWN_ROUTE_PATHS } from '@hcworkspace/hcui/bid-breakdowns/feature';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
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
      _downloadTemplate?: TemplateRef<unknown>,
      _viewSelectorTemplate?: TemplateRef<unknown>,
      _viewOptionsTemplate?: TemplateRef<unknown>,
      customLoad?: () => Promise<unknown>,
      customSave?: (state: unknown) => void
    ) =>
      ({
        keyExpr: 'description',
        columns: [],
        dataSource: [],
        stateStoring:
          customLoad && customSave
            ? { enabled: true, type: 'custom', customLoad, customSave }
            : { enabled: false, type: 'custom' },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: true,
          showColumnPicker: true,
          items: [],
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
  let mockRouter: Router;

  let selectedViewSignal = signal<View | null>(null);
  let isGridViewUpdatedSignal = signal(false);
  let isGridEditedSignal = signal(false);
  let appSettingsGroupExists$: Subject<boolean>;

  const mockBidBreakdownData: BidBreakdown[] = [
    {
      description: 'Test Item 1',
      id: 'bd-1',
      materialCost: 100,
      laborCost: 50,
      laborHrs: 2.5,
    },
    {
      description: 'Test Item 2',
      id: 'bd-2',
      materialCost: 200,
      laborCost: 75,
      laborHrs: 3.75,
    },
  ];

  const createMockGrid = () => {
    const state = jest.fn();
    return {
      state,
      grid: {
        dxGrid: {
          instance: { state },
        },
      },
    };
  };

  const setMepGridSignalValue = (
    grid: { dxGrid: { instance: { state: jest.Mock } } } | undefined
  ) => {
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
      getAllGridViews: jest.fn(),
      saveGridView: jest.fn(),
      updateGridView: jest.fn(),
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
      translate: jest.fn().mockImplementation((key: string) => key),
    });

    mockRouter = MockService(Router, {
      navigate: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: AuthenticateApi, useValue: MockService(AuthenticateApi) },
        { provide: BidBreakdownExportService, useValue: mockExportService },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: BidBreakdownFacade, useValue: mockBidBreakdownFacade },
        { provide: GridViewsApi, useValue: mockGridViewsApi },
        { provide: MepToastService, useValue: mockToastService },
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: Router, useValue: mockRouter },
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

    fixture.componentRef.setInput('bidBreakdowns', mockBidBreakdownData);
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
    it('should initialize grid options and set dataSource from mapped bid breakdowns', () => {
      expect(component.gridOptions).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.stateStoring?.type).toBe('custom');
      expect(component.gridOptions.dataSource).toHaveLength(2);
    });

    it('should pass templates and grid-view callbacks as all 6 arguments to grid config', async () => {
      const configCall = mockGridConfig.getGridOptions.mock.calls[0];
      expect(configCall).toHaveLength(6);

      const loadResult = await (configCall[4] as () => Promise<unknown>)();
      (configCall[5] as (state: unknown) => void)({ id: 'grid-state' });

      expect(loadResult).toBeNull();
      expect(mockGridViewsApi.loadSelectedViewGridConfig).toHaveBeenCalled();
      expect(component.currentGridState()).toEqual({ id: 'grid-state' });
    });

    it('should call getAllMepGridViews when app settings group exists', () => {
      appSettingsGroupExists$.next(true);

      expect(mockGridViewsApi.setDefaultView).toHaveBeenCalledWith(mockGridConfig.getDefaultView());
      expect(mockGridViewsApi.checkApplicationSettingsGroupExists).toHaveBeenCalled();
      expect(mockGridViewsApi.getAllGridViews).toHaveBeenCalled();
    });

    it('should call setSelectedView with default view when group does not exist', () => {
      appSettingsGroupExists$.next(false);

      expect(mockGridViewsApi.setSelectedView).toHaveBeenCalledWith(mockGridConfig.getDefaultView());
      expect(mockGridViewsApi.getAllGridViews).not.toHaveBeenCalled();
    });

    it('should only react once to isApplicationSettingsGroupExists$ (take(1))', () => {
      appSettingsGroupExists$.next(true);
      appSettingsGroupExists$.next(true);

      expect(mockGridViewsApi.getAllGridViews).toHaveBeenCalledTimes(1);
    });

    it('should set gridEdited to true when columns option changes and not applying a view', () => {
      component.gridOptions.onOptionChanged?.({ name: 'columns' } as any);

      expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(true);
    });

    it('should not set gridEdited when a non-columns option changes', () => {
      component.gridOptions.onOptionChanged?.({ name: 'sorting' } as any);

      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalled();
    });

    it('should not set gridEdited when columns change while a view is being applied', () => {
      (component as unknown as { isApplyingView: boolean }).isApplyingView = true;
      component.gridOptions.onOptionChanged?.({ name: 'columns' } as any);

      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalledWith(true);
    });

    it('should reset isApplyingView to false on onContentReady', () => {
      (component as unknown as { isApplyingView: boolean }).isApplyingView = true;
      component.gridOptions.onContentReady?.({} as any);

      expect((component as unknown as { isApplyingView: boolean }).isApplyingView).toBe(false);
    });

    it('should produce empty dataSource when bidBreakdowns input is empty', () => {
      fixture.componentRef.setInput('bidBreakdowns', []);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toHaveLength(0);
    });

    it('should translate empty description to noSystem key', () => {
      const emptyDescData: BidBreakdown[] = [
        { description: '', id: 'bd-1', materialCost: 10, laborCost: 5, laborHrs: 1 },
        { description: undefined as unknown as string, id: 'bd-2', materialCost: 20, laborCost: 10, laborHrs: 2 },
      ];
      fixture.componentRef.setInput('bidBreakdowns', emptyDescData);
      component.ngOnInit();

      const dataSource = component.gridOptions.dataSource as BidBreakdownView[];
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'bidBreakdownFeature.bidBreakdownGrid.noSystem'
      );
      expect(dataSource[0].description).toBe('bidBreakdownFeature.bidBreakdownGrid.noSystem');
      expect(dataSource[1].description).toBe('bidBreakdownFeature.bidBreakdownGrid.noSystem');
    });

    it('should preserve description when it has a non-empty value', () => {
      const dataSource = component.gridOptions.dataSource as BidBreakdownView[];

      expect(dataSource[0].description).toBe('Test Item 1');
      expect(dataSource[1].description).toBe('Test Item 2');
    });

    it('should pass noDataMessageTemplate to grid noDataInfoGraphic', () => {
      expect(component.gridOptions.noDataInfoGraphic!.messageTemplate).toBe(
        component.noDataMessageTemplate
      );
    });
  });

  describe('view actions', () => {
    it('should save current grid state for a non-default selected view', () => {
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

      expect(mockGridViewsApi.updateGridView).toHaveBeenCalledWith('view-1', 'Value', {
        gridConfig: { columns: ['description'] },
        inactiveColumnsInfo: ['total'],
      });
    });

    it('should default inactiveColumnsInfo to empty array when not set on view', () => {
      selectedViewSignal.set({
        id: 'view-no-inactive',
        name: 'Custom View',
        gridConfig: {},
        isDefaultView: false,
      });
      component.currentGridState.set({ columns: ['description'] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).toHaveBeenCalledWith('view-no-inactive', 'Value', {
        gridConfig: { columns: ['description'] },
        inactiveColumnsInfo: [],
      });
    });

    it('should not save view changes when selected view is the default view', () => {
      selectedViewSignal.set({
        id: 'default-view',
        name: 'All Columns',
        gridConfig: null,
        isDefaultView: true,
      });
      component.currentGridState.set({ columns: [] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should not save view changes when currentGridState is null', () => {
      selectedViewSignal.set({
        id: 'view-1',
        name: 'Custom View',
        gridConfig: null,
        isDefaultView: false,
      });
      component.currentGridState.set(null);

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should not save view changes when no view is selected', () => {
      selectedViewSignal.set(null);
      component.currentGridState.set({ columns: [] });

      component.onSaveViewChanges();

      expect(mockGridViewsApi.updateGridView).not.toHaveBeenCalled();
    });

    it('should discard view changes by applying the selected view state to the grid', () => {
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

    it('should call state(null) when selected view has no gridConfig', () => {
      const selectedView: View = {
        id: 'view-null-config',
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

    it('should not discard view changes when no view is selected', () => {
      const applyViewToGridSpy = jest.spyOn(component as any, 'applyViewToGrid');
      selectedViewSignal.set(null);
      setMepGridSignalValue(undefined);

      component.onDiscardViewChanges();

      expect(applyViewToGridSpy).not.toHaveBeenCalled();
    });

    it('should not discard view changes when grid is not available', () => {
      selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {}, isDefaultView: false });
      setMepGridSignalValue(undefined);

      expect(() => component.onDiscardViewChanges()).not.toThrow();
      expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalled();
    });
  });

  describe('constructor effects', () => {
    describe('apply-view effect', () => {
      it('should apply view to grid when selectedView changes and grid instance is available', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: { columns: [] } });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledWith({ columns: [] });
        expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
      });

      it('should call state(null) when view gridConfig is null', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v-null', name: 'Null Config', gridConfig: null });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledWith(null);
      });

      it('should not apply view when selectedView is null', () => {
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);
        selectedViewSignal.set(null);
        fixture.detectChanges();

        expect(mockGrid.state).not.toHaveBeenCalled();
      });

      it('should not apply view when grid instance is not available', () => {
        setMepGridSignalValue(undefined);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: {} });
        fixture.detectChanges();

        expect(mockGridViewsApi.setGridEdited).not.toHaveBeenCalled();
      });

      it('should not reapply view when view, grid, and gridConfig are all unchanged', () => {
        const sharedConfig = { columns: [{ dataField: 'labor' }] };
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();
        mockGrid.state.mockClear();

        selectedViewSignal.set({ id: 'v1', name: 'View (same config ref)', gridConfig: sharedConfig });
        fixture.detectChanges();

        expect(mockGrid.state).not.toHaveBeenCalled();
      });

      it('should reapply view when gridConfig reference changes for same view id', () => {
        const config1 = { columns: [{ dataField: 'col1' }] };
        const config2 = { columns: [{ dataField: 'col2' }] };
        const mockGrid = createMockGrid();
        setMepGridSignalValue(mockGrid.grid);

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: config1 });
        fixture.detectChanges();

        selectedViewSignal.set(null);
        fixture.detectChanges();

        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: config2 });
        fixture.detectChanges();

        expect(mockGrid.state).toHaveBeenCalledTimes(2);
      });

      it('should reapply view when grid reference changes for same view id and config', () => {
        const sharedConfig = { columns: [] };
        const mockGrid1 = createMockGrid();
        const mockGrid2 = createMockGrid();

        setMepGridSignalValue(mockGrid1.grid);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();

        selectedViewSignal.set(null);
        fixture.detectChanges();

        setMepGridSignalValue(mockGrid2.grid);
        selectedViewSignal.set({ id: 'v1', name: 'View', gridConfig: sharedConfig });
        fixture.detectChanges();

        expect(mockGrid2.state).toHaveBeenCalledWith(sharedConfig);
      });
    });

    describe('grid-view-updated effect', () => {
      it('should show success toast when a non-default view update completes', () => {
        selectedViewSignal.set({ id: 'v1', name: 'My View', gridConfig: null, isDefaultView: false });
        isGridViewUpdatedSignal.set(true);
        fixture.detectChanges();

        expect(mockTranslocoService.translate).toHaveBeenCalledWith(
          'gridViewsFeature.createView.successMessage',
          { viewName: 'My View' }
        );
        expect(mockToastService.success).toHaveBeenCalled();
        expect(mockGridViewsApi.setGridEdited).toHaveBeenCalledWith(false);
        expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false);
      });

      it('should reset the updated flag without a toast when the default view is selected', () => {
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

      it('should reset the updated flag without a toast when no view is selected', () => {
        selectedViewSignal.set(null);
        isGridViewUpdatedSignal.set(true);
        fixture.detectChanges();

        expect(mockToastService.success).not.toHaveBeenCalled();
        expect(mockGridViewsApi.setIsGridUpdated).toHaveBeenCalledWith(false);
      });

      it('should not show toast when isGridViewUpdated is false', () => {
        selectedViewSignal.set({ id: 'v1', name: 'My View', gridConfig: null, isDefaultView: false });
        isGridViewUpdatedSignal.set(false);
        fixture.detectChanges();

        expect(mockToastService.success).not.toHaveBeenCalled();
      });
    });
  });

  describe('onExportClick', () => {
    it('should call export service with grid instance, estimate name and breakdown name', () => {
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

    it('should not call export service when grid is not available', () => {
      setMepGridSignalValue(undefined);

      component.onExportClick();

      expect(mockExportService.exportGrid).not.toHaveBeenCalled();
    });

    it('should export with empty names when estimate and breakdown are unavailable', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      jest.spyOn(mockEstimatesApi, 'selectedEstimate').mockReturnValue(null as unknown as Estimate);
      jest
        .spyOn(mockBidBreakdownFacade, 'selectedBidBreakdownDefinition')
        .mockReturnValue(null as unknown as BidBreakdownDefinition);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({ estimateName: '', bidBreakdownName: '' })
      );
    });

    it('should reflect updated estimate name from EstimatesApi', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      jest
        .spyOn(mockEstimatesApi, 'selectedEstimate')
        .mockReturnValue({ id: '2', name: 'Updated Estimate' } as Estimate);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({ estimateName: 'Updated Estimate' })
      );
    });

    it('should reflect updated breakdown name from BidBreakdownFacade', () => {
      const mockGrid = createMockGrid();
      setMepGridSignalValue(mockGrid.grid);
      jest
        .spyOn(mockBidBreakdownFacade, 'selectedBidBreakdownDefinition')
        .mockReturnValue({ name: 'Updated Breakdown' } as BidBreakdownDefinition);

      component.onExportClick();

      expect(mockExportService.exportGrid).toHaveBeenCalledWith(
        expect.objectContaining({ bidBreakdownName: 'Updated Breakdown' })
      );
    });
  });

  describe('onGenerateReportClick', () => {
    it(`should navigate to /${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`, () => {
      component.onGenerateReportClick();

      expect(mockRouter.navigate).toHaveBeenCalledWith([`/${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`]);
    });
  });
});
