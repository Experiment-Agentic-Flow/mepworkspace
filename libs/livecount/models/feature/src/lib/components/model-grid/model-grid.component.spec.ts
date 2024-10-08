import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ModelGridComponent } from './model-grid.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DxPopupComponent } from 'devextreme-angular';
import { AddModelsComponent } from '../add-models/add-models.component';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';

describe('ModelGridComponent', () => {
  let component: ModelGridComponent;
  let fixture: ComponentFixture<ModelGridComponent>;
  let modelsFacade: ModelsFacade;
  let mepDialogService: MepDialogService;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;
  let quantityTakeoffApi: QuantityTakeoffApi;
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
  const partialExpectedGridOptions = {
    keyExpr: 'id',
    sorting: {
      mode: 'multiple',
    },
    editing: {
      mode: 'cell',
    },
  };
  const stateServiceStub = MockService(StateService, {
    selectedEstimate$: EMPTY,
    userId$: EMPTY,
  });

  beforeEach(async () => {
    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    modelsFacade = MockService(ModelsFacade, {
      models$: of([
        {
          id: 'modelID',
          estimateId: '',
          connectFileId: '',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupProperties: [],
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ]),
      modelsLoaded$: of(true),
      modelsLoadError$: of(false),
      selectedConnectFileId$: of(''),
      model3DTakeoffItemsAdded$: of(true),
      model3DTakeoffItemsAdding$: of(true),
    });
    spyOnAllFunctions(modelsFacade);

    mepDialogService = MockService(MepDialogService);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimateId'),
    });
    spyOnAllFunctions(estimatesApi);

    quantityTakeoffApi = MockService(QuantityTakeoffApi, {
      loadColumnOptions(estimateId: string) {},
    });
    spyOnAllFunctions(quantityTakeoffApi);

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
        MockComponent(MEPGridComponent),
        MockComponent(DxPopupComponent),
        MockComponent(AddModelsComponent),
      ],
      providers: [
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: MepToastService, useValue: toastService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: QuantityTakeoffApi, useValue: quantityTakeoffApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.gridOptions).toEqual(
      jasmine.objectContaining({
        hoverStateEnabled: true,
        editing: jasmine.objectContaining({
          mode: 'cell',
        }),
        toolbarOptions: jasmine.objectContaining({
          visible: true,
        }),
        stateStoring: jasmine.objectContaining({
          type: 'custom',
          enabled: true,
        }),
        scrolling: jasmine.objectContaining({
          mode: 'infinite',
          showScrollbar: 'onHover',
        }),
        sorting: jasmine.objectContaining({
          mode: 'multiple',
        }),
        selection: jasmine.objectContaining({
          mode: 'multiple',
          selectAllMode: 'allPages',
          showRowSelector: true,
          showCheckBoxesMode: 'always',
        }),
      })
    );
  });

  describe('constructor', () => {
    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('gridOptions.selection.menuItemClick() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onMenuItemClick');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ itemData: { menuType: 'All' } };
      mepGrid.gridOptions.selection.menuItemClick(mockEventData);
      expect(component.onMenuItemClick).toHaveBeenCalledWith(mockEventData);
    });

    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onRowSelectionChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });

    it('gridOptions.onCellClick() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onCellClick');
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
          selectAll: jasmine.createSpy('selectAll'),
          repaint: jasmine.createSpy('repaint'),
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
          deselectAll: jasmine.createSpy('deselectAll'),
          repaint: jasmine.createSpy('repaint'),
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
    it('should update name on editing', () => {
      createComponent();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      let model: Model3D = {
        id: '1',
        name: 'old Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        versionId: '1',
      };
      const mockEvent = <any>{ newData: { name: 'Edited Name' }, oldData: model };
      mepGrid.gridOptions.onRowUpdating(mockEvent);

      let updatedModel = {
        id: '1',
        name: 'Edited Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        versionId: '1',
      };
      expect(modelsFacade.updateModel).toHaveBeenCalledWith(updatedModel);
    });

    it('should update status on editing', () => {
      createComponent();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      let model: Model3D = {
        id: '1',
        name: 'Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        versionId: '1',
      };
      const mockEvent = <any>{ newData: { status: '2' }, oldData: model };
      mepGrid.gridOptions.onRowUpdating(mockEvent);

      let updatedModel = {
        id: '1',
        name: 'Name',
        status: '2',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        versionId: '1',
      };
      expect(modelsFacade.updateModel).toHaveBeenCalledWith(updatedModel);
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on thumbnailPath dataField ', () => {
      createComponent();
      const spy = spyOn(router, 'navigate').and.stub();
      const event = <any>{
        rowType: 'data',
        key: 'test123',
        column: { dataField: 'thumbnailPath' },
        row: { data: {} },
        data: { connectFileId: 'test123' },
      };
      component.onCellClick(event);
      expect(event.column.dataField).toBe('thumbnailPath');
      expect(spy.calls.first().args[0]).toMatch('/quantity-takeoff/' + event.key);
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
  });

  it('should trigger the Add Models modal when click button', () => {
    createComponent();

    const addModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'add-models-button');
    component.isAddModelsModalVisible = false;
    addModelsButton.itemClicked(undefined);

    expect(component.isAddModelsModalVisible).toEqual(true);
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
          selectAll: jasmine.createSpy('selectAll'),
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
        name: '3DModel1',
        thumbnailPath: 'model.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateId',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        versionId: '1',
      },
    ];

    spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

    createComponent();

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        deselectAll: jasmine.createSpy('deselectAll'),
        getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(models),
      },
    };

    const deleteModelsButton = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'delete-models-button');
    deleteModelsButton.itemClicked(undefined);

    expect(mepDialogService.customDialog).toHaveBeenCalled();
    expect(modelsFacade.deleteModel).toHaveBeenCalledWith(models[0]);
  });

  it('should show success toast when 3D takeoff is completed', () => {
    const mockModel3DTakeoffItemsAdded = true;
    modelsFacade.model3DTakeoffItemsAdded$ = of(mockModel3DTakeoffItemsAdded);
    createComponent();
    expect(toastService.success).toHaveBeenCalledWith('modelsFeature.newModelList.addModelTakeoffItemsCompleted');
    expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
  });

  it('should show error toast when 3D takeoff fails', () => {
    const mockModel3DTakeoffItemsAdded = false;
    modelsFacade.model3DTakeoffItemsAdded$ = of(mockModel3DTakeoffItemsAdded);
    createComponent();
    expect(toastService.error).toHaveBeenCalledWith('modelsFeature.newModelList.addModelTakeoffItemsFailed');
    expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
  });

  it('should show spinner when 3D takeoff is in progress', () => {
    const mockModel3DTakeoffItemsAdding = true;
    modelsFacade.model3DTakeoffItemsAdding$ = of(mockModel3DTakeoffItemsAdding);
    createComponent();
    component.isSpinnerVisible$.subscribe((visible) => expect(visible).toBeTruthy());
  });

  it('should stop spinner when 3D takeoff completed', () => {
    const mockModel3DTakeoffItemsAdding = false;
    modelsFacade.model3DTakeoffItemsAdding$ = of(mockModel3DTakeoffItemsAdding);
    createComponent();
    component.isSpinnerVisible$.subscribe((visible) => expect(visible).toBeFalsy());
  });

  it('should close the add model model on clicking cancel button', () => {
    createComponent();
    component.isAddModelsModalVisible = true;
    component.toggleAddModelModal();
    component.isAddModelsModalVisible = false;
  });

  it('should call loadColumnOptions on models$ change', () => {
    createComponent();
    modelsFacade.models$ = of([
      {
        id: 'modelID',
        estimateId: 'estimateId',
        connectFileId: 'fileId',
        name: '3D Model File Name',
        thumbnailPath: '',
        createdDate: '',
        status: '',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
      },
    ]);
    fixture.detectChanges();
    component.ngOnInit();
    expect(quantityTakeoffApi.loadColumnOptions).toHaveBeenCalledWith('estimateId');
  });
});
