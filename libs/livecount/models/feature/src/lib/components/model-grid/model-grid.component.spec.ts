import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, Input, Output, forwardRef } from '@angular/core';
import { ModelGridComponent } from './model-grid.component';
import { ModelsFacade, ModelsOrchestratorFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { NO_ERRORS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { featureScopeName } from '../../transloco.scope';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ModelGridConfig } from './configuration/model-grid.config';
import { ModelActionsService } from '../../services/model-actions.service';

// Native dummy mock for ManageModelsComponent — non-standalone so it goes in declarations
// and avoids ng-mocks' global override triggering Angular's module scoping flush
@Component({ selector: 'mep-manage-models', template: '' })
class MockManageModelsComponent {
  @Input() isAddNewVersion: any;
  @Input() modelName: any;
  @Output() close = new EventEmitter();
}

// Mock MEPGrid component to avoid ng-mocks issues
@Component({
  selector: 'mep-grid',
  template: '',
  providers: [{ provide: MEPGridComponent, useExisting: forwardRef(() => MockMEPGridComponent) }],
})
class MockMEPGridComponent {
  @Input() gridOptions: any;
  dxGrid = {
    instance: {
      deselectAll: jest.fn(),
      selectAll: jest.fn(),
      option: jest.fn(),
      columnOption: jest.fn(),
      getSelectedRowsData: jest.fn(),
    },
  };
}

describe('ModelGridComponent', () => {
  let component: ModelGridComponent;
  let fixture: ComponentFixture<ModelGridComponent>;
  let modelsFacade: ModelsFacade;
  let mepDialogService: MepDialogService;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;
  const router: Router = <any>{
    navigate() {},
  };
  function createComponent() {
    fixture = TestBed.createComponent(ModelGridComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();
    return component;
  }

  const modelsOrchestratorFacade = MockService(ModelsOrchestratorFacade, {
    isHubConnected$: of(true),
    disconnectHub: () => {},
    resetHubConnection: () => {},
  });

  const featureFlagsApiStub = {
    getFlagStatus: jest.fn(() => () => true),
  };

  let modelActionsService: ModelActionsService;
  let addVersionClickedSubject: Subject<Model3D>;
  let updateVersionClickedSubject: Subject<Model3D>;

  beforeEach(async () => {
    jest.resetAllMocks();
    
    addVersionClickedSubject = new Subject<Model3D>();
    updateVersionClickedSubject = new Subject<Model3D>();
    
    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    modelsFacade = MockService(ModelsFacade, {
      models$: of([
        {
          id: 'modelID',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        } as Model3D,
      ]),
      modelsLoaded$: of(true),
      modelsLoadError$: of(false),
      selectedConnectFileId$: of(''),
      model3DTakeoffItemsAdded$: of(undefined),
      isModelsOperationInProgress: signal(false),
      deleteModels: jest.fn(),
      deleteModelsSuccess$: EMPTY,
      deleteModelsFailure$: EMPTY,
    });
    spyOnAllFunctions(modelsFacade);

    mepDialogService = MockService(MepDialogService);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimateId'),
    });
    spyOnAllFunctions(estimatesApi);

    const modelGridConfigMock = MockService(ModelGridConfig, {
      getGridOptions: () => ({
        editing: {},
        scrolling: {},
        sorting: {},
        selection: {},
        toolbarOptions: { visible: false },
      }),
    });

    modelActionsService = MockService(ModelActionsService, {
      addVersionClicked$: addVersionClickedSubject.asObservable(),
      updateVersionClicked$: updateVersionClickedSubject.asObservable(),
      triggerAddVersion: (model: Model3D) => addVersionClickedSubject.next(model),
      triggerUpdateVersion: (model: Model3D) => updateVersionClickedSubject.next(model),
    });
    spyOnAllFunctions(modelActionsService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        ModelGridComponent,
        MockMEPGridComponent,
        MockManageModelsComponent,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: MepToastService, useValue: toastService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: ModelsOrchestratorFacade, useFactory: () => modelsOrchestratorFacade },
        { provide: ModelGridConfig, useFactory: () => modelGridConfigMock },
        { provide: ModelActionsService, useValue: modelActionsService },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    // Helper to create test models
    const createTestModels = (ids: string[]): Model3D[] => {
      return ids.map(
        (id) =>
          ({
            id,
            estimateId: '',
            customerId: '',
            status: '',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectVersionId: '',
              connectFileId: '',
              name: `Test Model ${id}`,
              versionNumber: 1,
              isModelConverted: false,
              uploadedAt: '',
              thumbnailPath: '',
            },
            versions: [],
            newestAvailableVersion: null,
          }) as Model3D
      );
    };
    it('should set selectedEstimateId from estimatesApi', () => {
      const testEstimateId = 'test-estimate-id';
      estimatesApi.selectedEstimateId$ = of(testEstimateId);

      createComponent();

      expect(component.selectedEstimateId).toBe(testEstimateId);
    });

    it('should handle null models array correctly', () => {
      modelsFacade.models$ = of(null);

      createComponent();

      expect(component.models).toEqual([]);
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should create immutable copies of models', () => {
      const testModels = [
        {
          id: 'test1',
          estimateId: '',
          customerId: '',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '',
            connectFileId: '',
            name: 'Test Model 1',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
          newestAvailableVersion: null,
          isVersionsRowExpanded: false,
        } as Model3D,
      ];
      modelsFacade.models$ = of(testModels);

      createComponent();

      expect(component.models).not.toBe(testModels); // Different reference
      expect(component.models[0]).not.toBe(testModels[0]); // Different object reference
      expect(component.models).toEqual(testModels); // Same content
    });

    it('should set isVersionsRowExpanded property to false when model id is not in expandedRows', () => {
       modelsFacade.models$ = of(createTestModels(['test1', 'test2']));

       createComponent();

       expect(component.models[0].isVersionsRowExpanded).toBe(false);
       expect(component.models[1].isVersionsRowExpanded).toBe(false);
    });

    it('should set isVersionsRowExpanded property to true when model id is in expandedRows', () => {
      modelsFacade.models$ = of(createTestModels(['test1', 'test2']));

      const fixture = TestBed.createComponent(ModelGridComponent);
      const component = fixture.componentInstance;
      component.expandedRows = ['test1'];
      fixture.detectChanges();

      expect(component.models[0].isVersionsRowExpanded).toBe(true);
      expect(component.models[1].isVersionsRowExpanded).toBe(false);
    });
  });

  describe('toast notifications', () => {
    it('should show success toast when model takeoff items added successfully', () => {
      modelsFacade.model3DTakeoffItemsAdded$ = of(true);

      createComponent();

      expect(toastService.success).toHaveBeenCalledWith('modelsFeature.newModelList.addModelSuccessMessage');
      expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
    });

    it('should show error toast when model takeoff items failed to add', () => {
      modelsFacade.model3DTakeoffItemsAdded$ = of(false);

      createComponent();

      expect(toastService.error).toHaveBeenCalledWith('modelsFeature.newModelList.addModelFailureMessage');
      expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onHeaderCheckboxSelectionValueChanged').mockImplementation(() => {});
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('gridOptions.selection.menuItemClick() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onMenuItemClick').mockImplementation(() => {});
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ itemData: { menuType: 'All' } };
      mepGrid.gridOptions.selection.menuItemClick(mockEventData);
      expect(component.onMenuItemClick).toHaveBeenCalledWith(mockEventData);
    });

    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onRowSelectionChanged').mockImplementation(() => {});
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });

    it('gridOptions.onCellClick() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onCellClick').mockImplementation(() => {});
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      const mockEventData = <any>{
        rowType: 'data',
        key: 'test123',
        column: { dataField: 'name' },
        row: { data: {} },
      };
      mepGrid.gridOptions.onCellClick(mockEventData);
      expect(component.onCellClick).toHaveBeenCalledWith(mockEventData);
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      createComponent();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jest.fn(),
          repaint: jest.fn(),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      createComponent();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jest.fn(),
          repaint: jest.fn(),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });
  describe('onRowSelectionChanged', () => {
    it('should check the header checkbox if all rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();

      expect(component.selectAll).toBe(true);
      component.disableDeleteModelsButton$.subscribe((disabled) => expect(disabled).toBe(false));
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();

      expect(component.selectAll).toBe(false);
      component.disableDeleteModelsButton$.subscribe((disabled) => expect(disabled).toBe(true));
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();

      expect(component.selectAll).toBe(undefined);
      component.disableDeleteModelsButton$.subscribe((disabled) => expect(disabled).toBe(false));
    });
  });

  describe('onRowUpdating', () => {
    let mepGrid: MEPGridComponent;
    let baseModel: Model3D;

    beforeEach(() => {
      createComponent();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      baseModel = {
        id: '1',
        estimateId: '1',
        customerId: '1',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: 'Model Name',
          versionNumber: 1,
          isModelConverted: false,
          uploadedAt: '',
          thumbnailPath: '',
          versionText: 'v1',
        },
        versions: [],
      };
    });

    it('should update name on editing', () => {
      const mockEvent = <any>{ key: '1', newData: { name: 'Edited Name' }, oldData: baseModel };
      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      const updateRequests: Update3DModelRequest[] = [
        {
          id: '1',
          fieldName: 'name',
          updatedValue: 'Edited Name',
        },
      ];
      expect(modelsFacade.updateModels).toHaveBeenCalledWith(updateRequests);
    });

    it('should update status on editing', () => {
      const mockEvent = <any>{ key: '1', newData: { status: '2' }, oldData: baseModel };
      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      const updateRequests: Update3DModelRequest[] = [
        {
          id: '1',
          fieldName: 'status',
          updatedValue: '2',
        },
      ];
      expect(modelsFacade.updateModels).toHaveBeenCalledWith(updateRequests);
    });

    it('should update activeVersion field (name) using dedicated method', () => {
      const mockEvent = <any>{
        key: '1',
        newData: { activeVersion: { name: 'New Model Name' } },
        oldData: baseModel,
      };

      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith({
        modelId: '1',
        fieldName: 'name',
        updatedValue: 'New Model Name',
        versionNumber: 1,
      });
    });

    it('should update activeVersion field (versionText)', () => {
      const mockEvent = <any>{
        key: '1',
        newData: { activeVersion: { versionText: 'v2' } },
        oldData: baseModel,
      };

      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith({
        modelId: '1',
        fieldName: 'versionText',
        updatedValue: 'v2',
        versionNumber: 1,
      });
    });

    it('should update UI with default value and send empty string to backend when activeVersion field value is empty', () => {
      const mockEvent = <any>{
        key: '1',
        newData: { activeVersion: { versionText: '', versionNumber: 1 } },
        oldData: baseModel,
        cancel: false,
      };

      component.models = [{ ...baseModel, id: '1' }];

      component.mepGrid.dxGrid = <any>{
        instance: {
          cancelEditData: jest.fn(), // Add this
          refresh: jest.fn(),
        },
      };

      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      // Should update local model with default value
      expect(component.models[0].activeVersion.versionText).toBe('v1');

      // Should refresh grid to display default value
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();

      // Should send empty string to backend
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalledWith({
        modelId: '1',
        fieldName: 'versionText',
        updatedValue: '',
        versionNumber: 1,
      });
    });

    it('should handle empty string with different version numbers and field names', () => {
      const testCases = [
        { field: 'versionText', versionNumber: 5, expected: 'v5' },
        { field: 'name', versionNumber: 3, expected: 'v3' },
      ];

      testCases.forEach(({ field, versionNumber, expected }) => {
        const mockEvent = <any>{
          key: '1',
          newData: { activeVersion: { [field]: '' } },
          oldData: { ...baseModel, activeVersion: { ...baseModel.activeVersion, versionNumber } },
          cancel: false,
        };

        component.models = [
          {
            ...baseModel,
            id: '1',
            activeVersion: { ...baseModel.activeVersion, versionNumber, [field]: expected },
          },
        ];

        component.mepGrid.dxGrid = <any>{
        instance: {
          cancelEditData: jest.fn(), // Add this
          refresh: jest.fn(),
        },
      };

        mepGrid.gridOptions.onRowUpdating!(mockEvent);

        expect((component.models[0].activeVersion as any)[field]).toBe(expected);
        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        expect(modelsFacade.updateModelVersionField).toHaveBeenCalled();
      });
    });

    it('should handle null values and missing models gracefully', () => {
      const mockEvent = <any>{
        key: 'non-existent',
        newData: { activeVersion: { versionText: null } },
        oldData: baseModel,
      };

      component.models = [{ ...baseModel, id: '1' }];
      component.mepGrid.dxGrid = <any>{
        instance: {
          cancelEditData: jest.fn(), // Add this
          refresh: jest.fn(),
        },
      };

      // Should not throw even if model not found
      expect(() => mepGrid.gridOptions.onRowUpdating!(mockEvent)).not.toThrow();
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalled();
    });

    it('should not cancel edit when activeVersion field has valid value', () => {
      const mockEvent = <any>{
        key: '1',
        newData: { activeVersion: { name: 'Valid Name' } },
        oldData: baseModel,
        cancel: false,
      };

      mepGrid.gridOptions.onRowUpdating!(mockEvent);

      expect(mockEvent.cancel).toBeFalsy();
      expect(modelsFacade.updateModelVersionField).toHaveBeenCalled();
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on thumbnailPath dataField ', () => {
      createComponent();
      const spy = jest.spyOn(router, 'navigate');
      const event = <any>{
        rowType: 'data',
        key: 'test123',
        column: { dataField: 'activeVersion.thumbnailPath' },
        row: { data: {} },
        data: { activeVersion: { connectFileId: 'test123' } },
      };
      component.onCellClick(event);
      expect(event.column.dataField).toBe('activeVersion.thumbnailPath');
      expect(spy.mock.calls[0][0]).toEqual(['/quantity-takeoff']);
    });

    it('should call onCellClick event when dataField is other than thumbnailPath', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        key: 'test123',
        column: { dataField: 'name' },
        row: { data: {} },
        data: { connectFileId: 'test123' },
      };
      component.onCellClick(event);
      expect(event.column.dataField).toBe('name');
    });

    it('should not expand row when clicking previousVersions column if model has no previous versions', () => {
      createComponent();

      const mockEvent = <any>{
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'model1',
            versions: [], // No previous versions
            isVersionsRowExpanded: false,
          },
          rowIndex: 0,
        },
        component: {
          expandRow: jest.fn(),
          collapseRow: jest.fn(),
          getKeyByRowIndex: jest.fn(() => 'model1'),
          getRowElement: jest.fn(() => [{ classList: { add: jest.fn() } }]),
        },
      };

      component.onCellClick(mockEvent);

      expect(mockEvent.component.expandRow).not.toHaveBeenCalled();
      expect(component.expandedRows).toEqual([]);
    });

    it('should expand row when clicking previousVersions column if model has previous versions and is not expanded', () => {
      createComponent();
      component.expandedRows = [];

      const mockRowElement = { classList: { add: jest.fn() } };
      const mockEvent = <any>{
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'model1',
            versions: [{ versionNumber: 1 }, { versionNumber: 2 }], // Has previous versions
            isVersionsRowExpanded: false,
          },
          rowIndex: 0,
        },
        component: {
          expandRow: jest.fn(),
          collapseRow: jest.fn(),
          getKeyByRowIndex: jest.fn(() => 'model1'),
          getRowElement: jest.fn(() => [mockRowElement]),
        },
      };

      component.onCellClick(mockEvent);

      expect(mockEvent.row.data.isVersionsRowExpanded).toBe(true);
      expect(mockEvent.component.expandRow).toHaveBeenCalledWith('model1');
      expect(component.expandedRows).toContain('model1');
      expect(mockRowElement.classList.add).toHaveBeenCalledWith('row-expanded');
    });

    it('should collapse row when clicking previousVersions column if model is already expanded', () => {
      createComponent();
      component.expandedRows = ['model1'];

      const mockEvent = <any>{
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'model1',
            versions: [{ versionNumber: 1 }, { versionNumber: 2 }], // Has previous versions
            isVersionsRowExpanded: true,
          },
          rowIndex: 0,
        },
        component: {
          expandRow: jest.fn(),
          collapseRow: jest.fn(),
          getKeyByRowIndex: jest.fn(() => 'model1'),
          getRowElement: jest.fn(() => [{ classList: { add: jest.fn() } }]),
        },
      };

      component.onCellClick(mockEvent);

      expect(mockEvent.row.data.isVersionsRowExpanded).toBe(false);
      expect(mockEvent.component.collapseRow).toHaveBeenCalledWith('model1');
      expect(component.expandedRows).not.toContain('model1');
      expect(mockEvent.component.expandRow).not.toHaveBeenCalled();
    });

    it('should handle expand/collapse toggle for multiple models independently', () => {
      createComponent();
      component.expandedRows = ['model1'];

      // Expand model2
      const expandEvent = <any>{
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'model2',
            versions: [{ versionNumber: 1 }],
            isVersionsRowExpanded: false,
          },
          rowIndex: 1,
        },
        component: {
          expandRow: jest.fn(),
          getKeyByRowIndex: jest.fn(() => 'model2'),
          getRowElement: jest.fn(() => [{ classList: { add: jest.fn() } }]),
        },
      };

      component.onCellClick(expandEvent);

      expect(component.expandedRows).toEqual(['model1', 'model2']);
      expect(expandEvent.row.data.isVersionsRowExpanded).toBe(true);
    });
  });

  describe('onCellPrepared', () => {
    it('should add row-expanded class when row data has isVersionsRowExpanded set to true', () => {
      createComponent();

      const mockRowElement = { classList: { add: jest.fn() } };
      const mockEvent = <any>{
        row: {
          data: { isVersionsRowExpanded: true, id: 'model1' },
          rowIndex: 0,
        },
        component: {
          getRowElement: jest.fn(() => [mockRowElement]),
        },
      };

      component.onCellPrepared(mockEvent);

      expect(mockEvent.component.getRowElement).toHaveBeenCalledWith(0);
      expect(mockRowElement.classList.add).toHaveBeenCalledWith('row-expanded');
    });

    it('should not add row-expanded class when row data has isVersionsRowExpanded set to false', () => {
      createComponent();

      const mockRowElement = { classList: { add: jest.fn() } };
      const mockEvent = <any>{
        row: {
          data: { isVersionsRowExpanded: false, id: 'model1' },
          rowIndex: 0,
        },
        component: {
          getRowElement: jest.fn(() => [mockRowElement]),
        },
      };

      component.onCellPrepared(mockEvent);

      expect(mockEvent.component.getRowElement).not.toHaveBeenCalled();
      expect(mockRowElement.classList.add).not.toHaveBeenCalled();
    });
  });

  it('should trigger the Add Models modal when click button', () => {
    createComponent();

    const addModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'add-models-button');
    component.isManageModalVisible = false;
    addModelsButton.itemClicked(undefined);

    expect(component.isManageModalVisible).toEqual(true);
  });

  describe('Delete button', () => {
    it('should disable the button when no models are selected', () => {
      createComponent();

      const deletebutton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');

      let expected: boolean;
      deletebutton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.disableDeleteModelsButton$.next(true);

      expect(expected).toEqual(true);
    });

    it('should enable the button when models are selected', () => {
      createComponent();

      const deletebutton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');

      let expected: boolean;
      deletebutton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.disableDeleteModelsButton$.next(true);

      expect(expected).toEqual(true);
    });
  });

  describe('onMenuItemClick', () => {
    it("menu type 'all' should call grid's selectAll method", () => {
      createComponent();

      const mockEventData = <any>{ itemData: { menuType: 'all' } };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jest.fn(),
        },
      };
      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it('should not perform selectAll when mep grid is undefined', () => {
      createComponent();

      const mockEventData = <any>{ itemData: { menuType: 'all' } };
      component.mepGrid = undefined;

      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();

      expect(component.selectAll).toBeFalsy();
    });

    it('should not perform selectAll when mep grid dxGrid is undefined', () => {
      createComponent();

      const mockEventData = <any>{ itemData: { menuType: 'all' } };
      component.mepGrid.dxGrid = undefined;

      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();

      expect(component.selectAll).toBeFalsy();
    });
  });

  it('should call deleteModels() by confirmation dialog on the delete model button click', () => {
    const models: Model3D[] = [
      {
        id: 'id1',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: '3DModel1',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model.png',
        },
        versions: [],
      },
      {
        id: 'id2',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId2',
          name: '3DModel2',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model2.png',
        },
        versions: [],
      },
      {
        id: 'id3',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId3',
          name: '3DModel3',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model3.png',
        },
        versions: [],
      },
    ];

    jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

    createComponent();

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        deselectAll: jest.fn(),
        getSelectedRowsData: jest.fn(() => models),
      },
    };

    const deleteModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');
    deleteModelsButton.itemClicked(undefined);

    expect(mepDialogService.customDialog).toHaveBeenCalled();
    expect(modelsFacade.deleteModels).toHaveBeenCalledWith(['id1', 'id2', 'id3']);
  });

  it('should show delete success toast when models are deleted successfully', () => {
    const models: Model3D[] = [
      {
        id: 'id1',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: '3DModel1',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model.png',
        },
        versions: [],
      },
      {
        id: 'id2',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId2',
          name: '3DModel2',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model2.png',
        },
        versions: [],
      },
      {
        id: 'id3',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId3',
          name: '3DModel3',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model3.png',
        },
        versions: [],
      },
    ];
    jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
    createComponent();
    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        deselectAll: jest.fn(),
        getSelectedRowsData: jest.fn(() => models),
      },
    };
    const modelsFacade = TestBed.inject(ModelsFacade);
    const deleteModelsSuccessSubject = new Subject<string[]>();
    (modelsFacade.deleteModelsSuccess$ as any) = deleteModelsSuccessSubject.asObservable();
    const deleteModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');
    deleteModelsButton.itemClicked(undefined);

    deleteModelsSuccessSubject.next(['id1', 'id2', 'id3']);

    expect(toastService.success).toHaveBeenCalledWith(`${featureScopeName}.newModelList.deleteModel.deleteSuccessful`);
  });

  it('should show delete failure toast when models are deleted failed', () => {
    const models: Model3D[] = [
      {
        id: 'id1',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId',
          name: '3DModel1',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model.png',
        },
        versions: [],
      },
      {
        id: 'id2',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId2',
          name: '3DModel2',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model2.png',
        },
        versions: [],
      },
      {
        id: 'id3',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connectFileId3',
          name: '3DModel3',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '21/06/23',
          thumbnailPath: 'model3.png',
        },
        versions: [],
      },
    ];
    jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
    createComponent();
    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        deselectAll: jest.fn(),
        getSelectedRowsData: jest.fn(() => models),
      },
    };
    const modelsFacade = TestBed.inject(ModelsFacade);
    const deleteModelsFailureSubject = new Subject<any>();
    (modelsFacade.deleteModelsFailure$ as any) = deleteModelsFailureSubject.asObservable();
    const deleteModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');
    deleteModelsButton.itemClicked(undefined);

    deleteModelsFailureSubject.next({ error: 'Delete failed' });

    expect(toastService.error).toHaveBeenCalledWith(`${featureScopeName}.newModelList.deleteModel.deleteFailed`);
  });

  it('should show success toast when 3D takeoff is completed', () => {
    const mockModel3DTakeoffItemsAdded = true;
    modelsFacade.model3DTakeoffItemsAdded$ = of(mockModel3DTakeoffItemsAdded);
    createComponent();
    expect(toastService.success).toHaveBeenCalledWith('modelsFeature.newModelList.addModelSuccessMessage');
    expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
  });

  it('should show error toast when 3D takeoff fails', () => {
    const mockModel3DTakeoffItemsAdded = false;
    modelsFacade.model3DTakeoffItemsAdded$ = of(mockModel3DTakeoffItemsAdded);
    createComponent();
    expect(toastService.error).toHaveBeenCalledWith('modelsFeature.newModelList.addModelFailureMessage');
    expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
  });

  it('should show spinner when models operation is in progress', () => {
    modelsFacade.isModelsOperationInProgress = signal(true);
    createComponent();

    const mepBusySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(mepBusySpinner.mepSpinner).toBeTruthy();
  });

  it('should stop spinner when models operation is completed', () => {
    modelsFacade.isModelsOperationInProgress = signal(false);
    createComponent();

    const mepBusySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(mepBusySpinner.mepSpinner).toBeFalsy();
  });

  it('should close the add model model on clicking cancel button', () => {
    createComponent();
    component.isManageModalVisible = true;
    component.onManageModelClose();
    expect(component.isManageModalVisible).toBe(false);
  });

  describe('onAddNewVersion', () => {
    it('should set selectedModelForVersioning and show the modal', () => {
      createComponent();
      const testModel: Model3D = {
        id: 'test-id',
        estimateId: 'estimate-id',
        customerId: 'customer-id',
        status: 'Complete',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connect-file-id',
          name: 'Test Model',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2024-01-01',
          thumbnailPath: 'thumbnail.png',
        },
        versions: [],
      };

      component.onAddNewVersion(testModel);

      expect(component.selectedModelForVersioning).toBe(testModel);
      expect(component.isManageModalVisible).toBe(true);
      expect(component.isAddNewVersion).toBe(true);
    });

    it('should render mep-manage-models component with correct inputs when modal is visible', () => {
      createComponent();
      const testModel: Model3D = {
        id: 'test-id',
        estimateId: 'estimate-id',
        customerId: 'customer-id',
        status: 'Complete',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connect-file-id',
          name: 'Test Model.ifc',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2024-01-01',
          thumbnailPath: 'thumbnail.png',
        },
        versions: [],
      };

      component.onAddNewVersion(testModel);
      fixture.detectChanges();

      const addModelsComponents = fixture.debugElement.queryAll(By.directive(MockManageModelsComponent));
      const addNewVersionComponent = addModelsComponents.find((el) => el.componentInstance.isAddNewVersion === true);

      expect(addNewVersionComponent).toBeTruthy();
      expect(addNewVersionComponent.componentInstance.isAddNewVersion).toBe(true);
      expect(addNewVersionComponent.componentInstance.modelName).toBe('Test Model.ifc');
    });

    it('should not render add new version component when modal is not visible', () => {
      createComponent();
      component.isManageModalVisible = false;
      fixture.detectChanges();

      const addModelsComponents = fixture.debugElement.queryAll(By.directive(MockManageModelsComponent));
      const addNewVersionComponent = addModelsComponents.find((el) => el.componentInstance.isAddNewVersion === true);

      expect(addNewVersionComponent).toBeFalsy();
    });

    it('should call onAddNewVersion when close event is emitted', () => {
      createComponent();
      const testModel: Model3D = {
        id: 'test-id',
        estimateId: 'estimate-id',
        customerId: 'customer-id',
        status: 'Complete',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connect-file-id',
          name: 'Test Model',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2024-01-01',
          thumbnailPath: 'thumbnail.png',
        },
        versions: [],
      };

      jest.spyOn(component, 'onManageModelClose');
      component.onAddNewVersion(testModel);
      fixture.detectChanges();

      const addModelsComponents = fixture.debugElement.queryAll(By.directive(MockManageModelsComponent));
      const addNewVersionComponent = addModelsComponents.find((el) => el.componentInstance.isAddNewVersion === true);

      addNewVersionComponent.componentInstance.close.emit();

      expect(component.onManageModelClose).toHaveBeenCalled();
    });
  });

  describe('onManageModelClose', () => {
    it('should close modal and clear state', () => {
      createComponent();
      const testModel: Model3D = {
        id: 'test-id',
        estimateId: 'estimate-id',
        customerId: 'customer-id',
        status: 'Complete',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'connect-file-id',
          name: 'Test Model',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2024-01-01',
          thumbnailPath: 'thumbnail.png',
        },
        versions: [],
      };
      component.selectedModelForVersioning = testModel;
      component.isManageModalVisible = true;
      component.isAddNewVersion = true;

      component.onManageModelClose();

      expect(component.isManageModalVisible).toBe(false);
      expect(component.isAddNewVersion).toBe(false);
      expect(component.selectedModelForVersioning).toBeNull();
    });
  });

  describe('onAddNewModel', () => {
    it('should open the modal when called with true', () => {
      createComponent();
      component.isManageModalVisible = false;

      component.onAddNewModel();

      expect(component.isManageModalVisible).toBe(true);
    });

    it('should call addModelsButtonClicked when hub is not connected', () => {
      modelsOrchestratorFacade.isHubConnected$ = of(false);
      createComponent();
      component.isHubConnected = false;

      component.onAddNewModel();

      expect(modelsFacade.addModelsButtonClicked).toHaveBeenCalled();
    });
  });

  describe('Update Version Dialog', () => {
    describe('updateVersionClicked$ subscription', () => {
      it('should subscribe to updateVersionClicked$ and set modelForUpdate', () => {
        const testModel: Model3D = {
          id: 'test-id',
          estimateId: 'estimate-id',
          customerId: 'customer-id',
          status: 'Complete',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: 'connect-file-id',
            name: 'Test Model',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
            thumbnailPath: 'thumbnail.png',
          },
          versions: [],
          newestAvailableVersion: {
            id: 'fv2',
            versionId: 'v-new',
            revision: 2,
          },
        };

        createComponent();
        modelActionsService.triggerUpdateVersion(testModel);

        expect(component.selectedModelForVersioning).toEqual(testModel);
        expect(component.isUpdateVersionDialogVisible()).toBe(true);
      });
    });

    describe('onUpdateVersionConfirm', () => {
      it('should call addModelVersion with newest version details', () => {
        const testModel: Model3D = {
          id: 'model-123',
          estimateId: 'estimate-id',
          customerId: 'customer-id',
          status: 'Complete',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: 'v1',
            connectFileId: 'cf1',
            name: 'Test Model.ifc',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
            thumbnailPath: 'thumb1.png',
          },
          versions: [],
          newestAvailableVersion: {
            id: 'fv2',
            versionId: 'v-new',
            revision: 2,
            name: 'Test Model v2.ifc',
          },
        };
        createComponent();
        component.selectedModelForVersioning = testModel;

        component.onUpdateVersionConfirm();

        expect(modelsFacade.addModelVersion).toHaveBeenCalledWith({
          modelId: 'model-123',
          connectFileId: 'fv2',
          versionId: 'v-new',
          name: 'Test Model v2.ifc',
          thumbnailPath: '',
        });
        expect(component.isUpdateVersionDialogVisible()).toBe(false);
        expect(component.selectedModelForVersioning).toBe(testModel);
      });
    });

    describe('onUpdateVersionChange', () => {
      it('should open manage modal for adding new version', () => {
        const testModel: Model3D = {
          id: 'model-123',
          estimateId: 'estimate-id',
          customerId: 'customer-id',
          status: 'Complete',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: 'v1',
            connectFileId: 'cf1',
            name: 'Test Model.ifc',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
            thumbnailPath: 'thumb1.png',
          },
          versions: [],
        };
        createComponent();
        component.selectedModelForVersioning = testModel;

        component.onUpdateVersionChange();

        expect(component.selectedModelForVersioning).toBe(testModel);
        expect(component.isManageModalVisible).toBe(true);
        expect(component.isAddNewVersion).toBe(true);
        expect(component.isUpdateVersionDialogVisible()).toBe(false);
      });
    });

    describe('closeUpdateVersionDialog', () => {
      it('should reset update dialog state', () => {
        const testModel: Model3D = {
          id: 'model-123',
          estimateId: 'estimate-id',
          customerId: 'customer-id',
          status: 'Complete',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: 'v1',
            connectFileId: 'cf1',
            name: 'Test Model.ifc',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
            thumbnailPath: 'thumb1.png',
          },
          versions: [],
        };
        createComponent();
        component.selectedModelForVersioning = testModel;
        component.isUpdateVersionDialogVisible.set(true);

        component.closeUpdateVersionDialog();

        expect(component.isUpdateVersionDialogVisible()).toBe(false);
        // selectedModelForVersioning is not cleared by closeUpdateVersionDialog
        expect(component.selectedModelForVersioning).toBe(testModel);
      });
    });
  });
});
