import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_rules';
import { Guid } from 'guid-typescript';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { WBSGridExtensionMethods } from '../../components/configuration/wbs-grid-extension-methods';
import { ManageExtendedWbsComponent } from './manage-extended-wbs.component';

describe('ManageExtendedWbsComponent', () => {
  let component: ManageExtendedWbsComponent;
  let fixture: ComponentFixture<ManageExtendedWbsComponent>;

  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return 'forestId';
    },
    get customerWbsNodes$() {
      return of([]);
    },
    get defaultNodeCopies$() {
      return of([]);
    },
    get deletedWbsNodes$() {
      return of([]);
    },
    toggleManageWbsSlider() {},
    bulkUpdateNodes() {},
    createNode() {},
    getTreeIdColors() {
      return of([]);
    },
  };

  const wbsStateService = <any>{
    get estimateWbsTreeList$() {
      return of([]);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        ManageExtendedWbsComponent,
        SliderPanelComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
        MockDirective(CdkTrapFocus),
      ],
      providers: [
        ManageExtendedWbsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleManageWbsSlider with false and disable the trashcan button when onCancel is called', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      },
    };

    const selectedRowId = [];
    component.selectedRowId$.subscribe((result) => selectedRowId.push(result));

    component.onCancel();

    expect(selectedRowId[0]).toEqual(null);
    expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  describe('ngOnInit', () => {
    it('ngOnInit() should set the grid options', () => {
      const customerForestId = 'id1234';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));

      const updateDataSourceSpy = spyOn(component, 'updateDataSource');
      component.gridOptions = <any>{
        columns: [
          {
            dataField: 'nodeName',
          },
        ],
        editing: {
          mode: '',
          allowUpdating: null,
        },
        scrolling: {
          showScrollbar: '',
        },
        paging: {
          enabled: null,
        },
        grouping: {
          autoExpandAll: null,
        },
        toolbarOptions: {
          visible: false,
          items: null,
        },
      };
      component.dataSource = <any>{};

      component.ngOnInit();

      expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.editing.mode).toEqual('row');
      expect(component.gridOptions.editing.allowUpdating).toBeDefined();
      expect(component.gridOptions.editing.allowUpdating).toEqual(false);
      expect(component.gridOptions.paging.enabled).toBeDefined();
      expect(component.gridOptions.paging.enabled).toEqual(true);
      expect(component.gridOptions.grouping.autoExpandAll).toBeDefined();
      expect(component.gridOptions.grouping.autoExpandAll).toEqual(true);
      expect(component.gridOptions.onCellPrepared).toBeDefined();
      expect(component.gridOptions.onEditCanceled).toBeDefined();
      expect(component.gridOptions.onEditorPrepared).toBeDefined();
      expect(component.gridOptions.onRowClick).toBeDefined();
      expect(component.gridOptions.onRowValidating).toBeDefined();
      expect(component.gridOptions.onRowRemoving).toBeDefined();
      expect(component.gridOptions.onSaving).toBeDefined();
      expect(component.gridOptions.onSaved).toBeDefined();
      expect(component.gridOptions.onSelectionChanged).toBeDefined();
      expect(component.gridOptions.onToolbarPreparing).toBeDefined();
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.extensionMethods).toBeDefined();
      expect((component.gridOptions.extensionMethods as WBSGridExtensionMethods).customerForestId).toEqual(
        customerForestId
      );
    });

    it('should call updateDataSource when customerWbsNodes$ emits and isNodeReactivated is true', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([<any>{ id: '1' }, <any>{ id: '2' }]));

      const updateDataSourceSpy = spyOn(component, 'updateDataSource');
      component.isNodeReactivated = true;

      component.ngOnInit();

      expect(component.isNodeReactivated).toEqual(false);
      expect(updateDataSourceSpy).toHaveBeenCalledTimes(2);
    });

    it('should not call updateDataSource when customerWbsNodes$ emits but isNodeReactivated is false', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([<any>{ id: '1' }, <any>{ id: '2' }]));

      const updateDataSourceSpy = spyOn(component, 'updateDataSource');
      component.isNodeReactivated = false;

      component.ngOnInit();

      expect(component.isNodeReactivated).toEqual(false);
      expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    });

    it('on ngOnInit() should set customerWbsNodes array of type WbsNodeExtended by mapping tree name and color from state', () => {
      const wbsTree1: WorkBreakdownTree = { id: 'treeId1', name: 'Tree1', color: 'blue' };
      const wbsTree2: WorkBreakdownTree = { id: 'treeId2', name: 'Tree2', color: 'red' };

      const wbsTrees: WorkBreakdownTree[] = [wbsTree1, wbsTree2];
      const treeIdColors = [
        {
          treeId: wbsTree1.id,
          color: wbsTree1.color,
        },
        {
          treeId: wbsTree2.id,
          color: wbsTree2.color,
        },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const forestId = 'customerForestId';
      const wbsNode1: WbsNode = {
        id: 'id1',
        nodeName: 'nodeName1',
        treeId: wbsTree1.id,
        forestId: forestId,
        deleted: false,
      };
      const wbsNode2: WbsNode = {
        id: 'id2',
        nodeName: 'nodeName2',
        treeId: wbsTree2.id,
        forestId: forestId,
        deleted: false,
      };
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode1, wbsNode2]));

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedWbsNode1: WbsNodeExtended = {
        id: wbsNode1.id,
        treeId: wbsNode1.treeId,
        treeName: wbsTree1.name,
        forestId: forestId,
        nodeName: wbsNode1.nodeName,
        color: wbsTree1.color,
        isSelected: false,
      };
      const expectedWbsNode2: WbsNodeExtended = {
        id: wbsNode2.id,
        treeId: wbsNode2.treeId,
        treeName: wbsTree2.name,
        forestId: forestId,
        nodeName: wbsNode2.nodeName,
        color: wbsTree2.color,
        isSelected: false,
      };
      expect(component.customerWbsNodes).toEqual([expectedWbsNode1, expectedWbsNode2]);
    });

    it('on ngOnInit() should add the node placeholder to an empty category', () => {
      const wbsTree1: WorkBreakdownTree = { id: 'treeId1', name: 'Area', color: 'blue' };
      const wbsTree2: WorkBreakdownTree = { id: 'treeId2', name: 'System', color: 'red' };
      const wbsTrees: WorkBreakdownTree[] = [wbsTree1, wbsTree2];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'customerForestId';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(forestId));
      const treeIdColors = [
        {
          treeId: wbsTree1.id,
          color: wbsTree1.color,
        },
        {
          treeId: wbsTree2.id,
          color: wbsTree2.color,
        },
      ];
      const wbsNodeForTree1: WbsNode = {
        id: 'idNode1',
        nodeName: 'nodeName1',
        treeId: wbsTree1.id,
        forestId: forestId,
        deleted: false,
      };
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNodeForTree1]));
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const placeholderIdForTree2 = '4321';
      Guid.create = jasmine.createSpy('create').and.returnValue(placeholderIdForTree2);

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedWbsNodeForTree1: WbsNodeExtended = {
        id: wbsNodeForTree1.id,
        treeId: wbsNodeForTree1.treeId,
        treeName: wbsTree1.name,
        forestId: forestId,
        nodeName: wbsNodeForTree1.nodeName,
        color: wbsTree1.color,
        isSelected: false,
      };

      const expectedPlacehoderForTree2 = <any>{
        id: placeholderIdForTree2,
        treeId: wbsTree2.id,
        forestId: forestId,
        nodeName: 'en.workBreakdownStructure.treeNames.emptyCategory',
        color: wbsTree2.color,
        isPlaceholderRow: true,
      };

      expect(component.customerWbsNodes.length).toEqual(2);
      expect(component.customerWbsNodes).toEqual([expectedWbsNodeForTree1, expectedPlacehoderForTree2]);
    });
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('onRowRemoving() should set selectedRowId with null', () => {
    const emit = [];
    component.selectedRowId$.subscribe((result) => emit.push(result));

    component.gridOptions.onRowRemoving(<any>{});

    expect(emit[0]).toEqual(null);
  });

  describe('onEditCanceled()', () => {
    it('should delete a row with the index of indexOfEditedRow when the indexOfEditedRow is different of -1 and then set it to -1', () => {
      const rows = [
        <any>{ isEditing: false, data: { id: '1', isNewNode: false, isPlaceholderRow: false } },
        <any>{ isEditing: true, data: { id: '2', isNewNode: false, isPlaceholderRow: false } },
      ];

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            deleteRow: jasmine.createSpy('deleteRow'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              items() {
                return [<any>{ id: 0 }, <any>{ id: 1 }];
              },
            }),
            getVisibleRows: jasmine.createSpy('getVisibleRow').and.returnValue(rows),
          },
        },
      };

      const indexOfEditedRow = 1;
      component.indexOfEditedRow = indexOfEditedRow;

      component.gridOptions.onEditCanceled(<any>{});

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(indexOfEditedRow);
      expect(component.indexOfEditedRow).toEqual(-1);
    });

    it('should update the placeholder row when the canceled row is a placeholder', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const rows = [
        <any>{ isEditing: true, data: { id: '1', isNewNode: false, isPlaceholderRow: true, treeId: treeId1 } },
        <any>{ isEditing: false, data: { id: '2', isNewNode: false, isPlaceholderRow: false, treeId: treeId2 } },
      ];
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: 'Area', color: 'blue' },
        { id: treeId2, name: 'System', color: 'red' },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: treeId1,
        forestId: 'customerForestId',
        deleted: false,
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedRowKey = '1';
      const rowIndex = 0;
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue([selectedRowKey]),
            getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(rowIndex),
            deleteRow: jasmine.createSpy('deleteRow'),
            getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
              items() {
                return [<any>{ id: selectedRowKey, isPlaceholderRow: true }, <any>{ id: '2' }];
              },
              store: jasmine.createSpy('store').and.returnValue({
                push: jasmine.createSpy('push'),
              }),
            }),
            refresh: jasmine.createSpy('refresh').and.callThrough(),
            getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(rows),
            clearSelection: jasmine.createSpy('clearSelection').and.callThrough(),
          },
        },
      };

      component.indexOfEditedRow = 1;

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');

      const selectedRowId = [];
      component.selectedRowId$.subscribe((result) => selectedRowId.push(result));

      component.gridOptions.onEditCanceled(<any>{});

      expect(translateSpy).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.deleteRow).not.toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.getDataSource().store().push).toHaveBeenCalled();
      expect(selectedRowId[0]).toEqual(null);
    });

    it('should delete the selected row when the indexOfEditedRow is -1', () => {
      const rows = [
        <any>{ isEditing: false, data: { id: '1', isNewNode: false } },
        <any>{ isEditing: true, data: { id: '2', isNewNode: false } },
      ];
      const selectedRowKey = 'rowKey';
      const rowIndex = 0;
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(selectedRowKey),
            getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(rowIndex),
            deleteRow: jasmine.createSpy('deleteRow'),
            getDataSource() {
              return {
                items() {
                  return [<any>{ id: selectedRowKey }, <any>{ id: 1 }];
                },
              };
            },
            getVisibleRows: jasmine.createSpy('getVisibleRow').and.returnValue(rows),
          },
        },
      };

      component.gridOptions.onEditCanceled(<any>{});

      expect(component.mepGrid.dxGrid.instance.getSelectedRowKeys).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.getRowIndexByKey).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(rowIndex);
    });
  });

  using
    .cases([null, 1], [undefined, 1], ['test-placeholder', 0])
    .it('onEditorPrepared() should set the placeholder on the added row', (placeholder, times) => {
      const event = <any>{ editorOptions: { placeholder: placeholder } };
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');

      component.gridOptions.onEditorPrepared(event);

      expect(translateSpy).toHaveBeenCalledTimes(times);
    });

  describe('deleteSelectedNode()', () => {
    it('should delete selectedNode and delete the row when the node is an existing one and has the forest id equal to the customerForestId', () => {
      const customerForestId = '1234Forest';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const selectedNode: WbsNode = <WbsNode>{
        forestId: customerForestId,
        treeId: 'treeId2',
        id: 'nodeId2',
        nodeName: 'Area 5',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 0,
            deleteRow: jasmine.createSpy('deleteRow'),
            getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([selectedNode]),
          },
        },
      };

      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      component.deleteSelectedNode();

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(0);
      expect(emit[0]).toEqual(null);
      expect(selectedNode.deleted).toEqual(true);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith([selectedNode], customerForestId, selectedNode.treeId);
    });

    it('should delete the copy of the selectedNode when the node is a default existing one and has the forest id different of the customerForestId', () => {
      const customerForestId = '1234Forest';
      const defaultNode: WbsNode = {
        forestId: customerForestId,
        nodeName: 'Area 5',
        treeId: 'treeId1',
        id: 'node1',
        isDefaultNodeCopy: true,
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNode]));
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const selectedNode: WbsNode = {
        forestId: 'defaultForest',
        nodeName: defaultNode.nodeName,
        treeId: defaultNode.treeId,
        id: defaultNode.id,
        isDefaultNodeCopy: false,
      };
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
            deleteRow: jasmine.createSpy('deleteRow'),
            getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([selectedNode]),
          },
        },
      };

      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      component.deleteSelectedNode();

      const defaultNodeToDelete = { ...defaultNode };
      defaultNodeToDelete.deleted = true;

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(emit[0]).toEqual(null);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [defaultNodeToDelete],
        customerForestId,
        defaultNodeToDelete.treeId
      );
    });

    it('should delete a copy of the selectedNode when the node is a default non-existing one and has the forest id different of the customerForestId', () => {
      const customerForestId = '1234Forest';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const selectedNode: WbsNode = {
        forestId: 'defaultForest',
        nodeName: 'Area 5',
        treeId: 'treeId1',
        id: 'node1',
        isDefaultNodeCopy: false,
      };
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
            deleteRow: jasmine.createSpy('deleteRow'),
            getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([selectedNode]),
          },
        },
      };

      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      component.deleteSelectedNode();

      const defaultNodeToDelete = { ...selectedNode };
      defaultNodeToDelete.forestId = customerForestId;
      defaultNodeToDelete.deleted = false;
      defaultNodeToDelete.isDefaultNodeCopy = true;

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(emit[0]).toEqual(null);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [defaultNodeToDelete],
        customerForestId,
        defaultNodeToDelete.treeId
      );
    });
  });

  describe('onRowClick()', () => {
    it('should not do anything if event is null', () => {
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(null);

      expect(emit[0]).toEqual(null);
    });

    it('should not do anything if row type is not of type "data"', () => {
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      const event = <any>{
        data: {
          id: '1',
          isPlaceholderRow: false,
          isEditing: false,
        },
        rowType: 'group',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{},
        },
      };

      component.gridOptions.onRowClick = (event) => component.onRowClick(event);
      component.gridOptions.onRowClick(event);

      expect(emit[0]).toEqual(null);
    });

    it('should not do anything if the row is a placeholder row', () => {
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      const event = <any>{
        data: {
          id: '1',
          isPlaceholderRow: true,
          isEditing: false,
        },
        rowType: 'data',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{},
        },
      };

      component.gridOptions.onRowClick = (event) => component.onRowClick(event);
      component.gridOptions.onRowClick(event);

      expect(emit[0]).toBeNull();
    });

    it('should not do anything if the row is editing', () => {
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      const event = <any>{
        data: {
          id: '1',
          isPlaceholderRow: false,
          isEditing: true,
        },
        rowType: 'data',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{},
        },
      };

      component.gridOptions.onRowClick = (event) => component.onRowClick(event);
      component.gridOptions.onRowClick(event);

      expect(emit[0]).toBeNull();
    });

    it('should disable the trashcan button if the row of type "data" it is already selected and the row is not a placeholder or in editing', () => {
      const selectedItemKey = 'id';
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      const event = <any>{
        data: {
          id: selectedItemKey,
          isPlaceholderRow: false,
          isEditing: false,
        },
        rowType: 'data',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            clearSelection: jasmine.createSpy('clearSelection'),
          },
        },
      };

      component.gridOptions.onRowClick = (event) => component.onRowClick(event);
      component.gridOptions.onRowClick(event);

      component.gridOptions.onRowClick(event);

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('deleteTagDisabled');
      const result = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        result.push(tooltipText);
      });

      const disableItemResult = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disableItem) => {
        disableItemResult.push(disableItem);
      });

      expect(result[0]).toEqual('deleteTagDisabled');
      expect(disableItemResult[0]).toEqual(true);

      expect(emit[0]).toEqual(null);
      expect(emit[1]).toEqual(selectedItemKey);
      expect(emit[2]).toEqual(null);
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
    });

    it('should enable the trashcan button if the row of type "data" is not already selected and the row is not a placeholder or in editing', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('deleteTagEnabled');

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;

      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      fixture.detectChanges();

      const selectedItemKey = 'id';

      const event = <any>{
        data: {
          id: selectedItemKey,
          isPlaceholderRow: false,
          isEditing: false,
        },
        rowType: 'data',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{},
        },
      };

      component.gridOptions.onRowClick = (event) => component.onRowClick(event);
      component.gridOptions.onRowClick(event);

      const result = [];
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        result.push(tooltipText);
      });

      const disableItemResult = [];
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disableItem) => {
        disableItemResult.push(disableItem);
      });

      expect(result[0]).toEqual('deleteTagEnabled');
      expect(disableItemResult[0]).toEqual(false);

      expect(emit[0]).toEqual(null);
      expect(emit[1]).toEqual(selectedItemKey);
    });
  });

  it('should set tagName column options', () => {
    const tagNameColumn = component.tagNameColumn;
    expect(tagNameColumn.allowEditing).toBeTruthy();
    expect(tagNameColumn.dataField).toEqual('nodeName');
    expect(tagNameColumn.cssClass).toEqual('read-only-cell');
    expect(tagNameColumn.caption).toBeDefined();

    const requiredRule = component.validationRules[0] as RequiredRule;
    expect(requiredRule).toBeDefined();
    expect(requiredRule.type).toEqual('required');
    expect(requiredRule.trim).toBeTruthy();
    expect(requiredRule.message).toBeDefined();

    const customRule = component.validationRules[1] as CustomRule;
    expect(customRule.type).toEqual('custom');
    expect(customRule.message).toBeDefined();
    expect(customRule.ignoreEmptyValue).toBeTruthy();
    expect(customRule.reevaluate).toBeTruthy();
    expect(customRule.validationCallback).toBeDefined();

    const validateExistingWbsSpy = spyOn(component, 'validateExistingWbs');
    customRule.validationCallback(<any>{ value: 'nodeName' });

    expect(validateExistingWbsSpy).toHaveBeenCalledWith({ value: 'nodeName' });
  });

  it('should set toolbar items properly', () => {
    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.toolbarOptions.items.length).toBe(1);
    expect(component.gridOptions.toolbarOptions.items[0]).toBeDefined();
    expect(component.gridOptions.toolbarOptions.items[0].location).toEqual('after');
    expect(component.gridOptions.toolbarOptions.items[0].template).toEqual('deleteAction');
  });

  it('onToolbarPreparing should set id and class for toolbar', () => {
    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    mepGrid.gridOptions.onToolbarPreparing = (event) => component.onToolbarPreparing(event);

    const event = <any>{
      toolbarOptions: {
        elementAttr: null,
      },
    };

    mepGrid.gridOptions.onToolbarPreparing(event);

    expect(event.toolbarOptions.elementAttr.id).toEqual('manageWbsActionToolBar');
    expect(event.toolbarOptions.elementAttr.class).toEqual('mep-toolbar-compact');
  });

  it('should call deleteSelectedNode when the deleteAction item clicked is called', () => {
    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const deleteSelectedNodeSpy = spyOn(component, 'deleteSelectedNode');

    component.gridOptions.toolbarOptions.items[0].itemClicked(undefined);

    expect(deleteSelectedNodeSpy).toHaveBeenCalledTimes(1);
  });

  describe('onSaved()', () => {
    it('should do nothing when the change type is not update', () => {
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            clearSelection: jasmine.createSpy('clearSelection'),
          },
        },
      };

      const selectedRowId = [];
      component.selectedRowId$.subscribe((result) => selectedRowId.push(result));

      const event = <any>{
        changes: [{ type: 'remove', data: { isNewNode: true } }],
      };

      component.gridOptions.onSaved(event);

      expect(selectedRowId[0]).toEqual(null);
      expect(event.changes[0].data.isNewNode).toEqual(true);
      expect(component.mepGrid.dxGrid.instance.clearSelection).not.toHaveBeenCalled();
    });

    it('should clear grid instance selection and set isNewNode property on false when the change type is update', () => {
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            clearSelection: jasmine.createSpy('clearSelection'),
          },
        },
      };

      const selectedRowId = [];
      component.selectedRowId$.subscribe((result) => selectedRowId.push(result));

      const event = <any>{
        changes: [{ type: 'update', data: { isNewNode: true } }],
      };

      component.gridOptions.onSaved(event);

      expect(selectedRowId[0]).toBeNull();
      expect(event.changes[0].data.isNewNode).toEqual(false);
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
    });
  });

  using
    .cases(['Level  1', false], ['Level 2', true], ['Level 3', false])
    .it('validateExistingWbs() should validate if the node name is unique', (nodeName, expectedResult) => {
      const forestId = '99834';
      const treeId = '5665';
      const options = <any>{ value: nodeName, data: { treeId: treeId } };

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const wbsNodes: WbsNode[] = [
        { nodeName: 'Level 1', id: '12', treeId: treeId, forestId: forestId },
        { nodeName: 'Level 3', id: '13', treeId: treeId, forestId: 'defaultForest' },
      ];
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of(wbsNodes));

      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.validateExistingWbs(options);

      expect(result).toEqual(expectedResult);
    });

  describe('onRowValidating()', () => {
    it('should set newWbsTag with the new value and return true if the new row is valid', () => {
      const oldNode = {
        id: 'oldId',
        forestId: 'oldForestId',
        nodeName: 'oldNodeName',
        treeId: 'oldTreeId',
      };
      const newNode = { ...oldNode, nodeName: 'newNodeName' };
      const event = <any>{
        isValid: true,
        oldData: oldNode,
        newData: newNode,
      };

      const resultValidation: any = component.gridOptions.onRowValidating(event);

      expect(resultValidation).toEqual(true);
    });

    it('should return false if the new row is invalid', () => {
      const event = <any>{
        isValid: false,
      };

      const resultValidation: any = component.gridOptions.onRowValidating(event);

      expect(resultValidation).toEqual(false);
    });
  });

  describe('onSavingWbs()', () => {
    it('should set event.cancel on true if event changes array is empty', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const createNodeSpy = spyOn(wbsFacade, 'createNode');

      const event = <any>{
        cancel: false,
        changes: [],
      };

      component.gridOptions.onSaving(event);

      expect(createNodeSpy).not.toHaveBeenCalled();
      expect(event.cancel).toEqual(true);
    });

    it('should do nothing if event.changes type is remove', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const createNodeSpy = spyOn(wbsFacade, 'createNode');

      const event = <any>{
        changes: [
          {
            type: 'remove',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(createNodeSpy).not.toHaveBeenCalled();
    });

    it('should create the node using the newWbsTagNode if it is not a deleted one', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const createNodeSpy = spyOn(wbsFacade, 'createNode');
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerForestId'));

      const wbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: component.customerForestId,
        deleted: false,
      };
      component.newWbsTagNode = wbsNode;

      const event = <any>{
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(createNodeSpy).toHaveBeenCalledWith(wbsNode);
    });

    it('should reactivate the node with the given nodeName if it is a deleted customer node', () => {
      const customerForestId = 'customeForestId';
      const deletedWbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: true,
        isDefaultNodeCopy: false,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([deletedWbsNode]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const reactivatedNode = {
        id: deletedWbsNode.id,
        nodeName: deletedWbsNode.nodeName,
        treeId: deletedWbsNode.treeId,
        forestId: customerForestId,
        deleted: false,
        isDefaultNodeCopy: false,
      };
      component.newWbsTagNode = { ...reactivatedNode };
      component.isNodeReactivated = false;
      const event = <any>{
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(component.isNodeReactivated).toEqual(true);
      expect(bulkUpdateNodespy).toHaveBeenCalledWith([reactivatedNode], customerForestId, deletedWbsNode.treeId);
    });

    it('should reactivate the node with the given nodeName if it is a default deleted node', () => {
      const customerForestId = 'customeForestId';
      const defaultWbsNodeCopy: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultWbsNodeCopy]));
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const reactivatedNode = {
        id: defaultWbsNodeCopy.id,
        nodeName: defaultWbsNodeCopy.nodeName,
        treeId: defaultWbsNodeCopy.treeId,
        forestId: customerForestId,
        deleted: false,
        isDefaultNodeCopy: defaultWbsNodeCopy.isDefaultNodeCopy,
      };
      component.newWbsTagNode = { ...reactivatedNode };
      component.isNodeReactivated = false;
      const event = <any>{
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(component.isNodeReactivated).toEqual(true);
      expect(bulkUpdateNodespy).toHaveBeenCalledWith([reactivatedNode], customerForestId, defaultWbsNodeCopy.treeId);
    });
  });

  describe('onSelectionChanged()', () => {
    it('should do nothing if the event.currentDeselectedRowKeys and event.currentSelectedRowKeys are empty', () => {
      const event = <any>{
        component: <any>{ cancelEditData: jasmine.createSpy('cancelEditData') },
        currentDeselectedRowKeys: [],
        currentSelectedRowKeys: [],
        selectedRowsData: [],
      };

      component.gridOptions.onSelectionChanged(event);

      expect(event.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should call cancelEditData and set indexOfEditedRow when currentDeselectedRowKeys and currentSelectedRowKeys are populated and the deselected row contains a new node in edit mode', () => {
      const selectedRowKey = '112';
      const deselectedRowKey = '113';
      const rows = [
        <any>{ isEditing: false, data: { id: selectedRowKey, isNewNode: false } },
        <any>{ isEditing: true, data: { id: deselectedRowKey, isNewNode: true } },
      ];
      const selectedRowsData = rows[0].data;
      const deselectedRowIndex = 1;
      const event = <any>{
        component: <any>{
          cancelEditData: jasmine.createSpy('cancelEditData'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(rows),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(deselectedRowIndex),
        },
        currentSelectedRowKeys: [selectedRowKey],
        currentDeselectedRowKeys: [deselectedRowKey],
        selectedRowsData: [selectedRowsData],
      };

      component.gridOptions.onSelectionChanged(event);

      expect(component.indexOfEditedRow).toEqual(deselectedRowIndex);
      expect(event.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not call cancelEditData and set indexOfEditedRow when currentDeselectedRowKeys and currentSelectedRowKeys are populated but the deselected row does not contains a new node', () => {
      const selectedRowKey = '112';
      const deselectedRowKey = '113';
      const rows = [
        <any>{ isEditing: false, data: { id: selectedRowKey, isNewNode: false } },
        <any>{ isEditing: true, data: { id: deselectedRowKey, isNewNode: false } },
      ];
      const deselectedRowIndex = 1;
      const selectedRowsData = rows[0].data;
      const event = <any>{
        component: <any>{
          cancelEditData: jasmine.createSpy('cancelEditData'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(rows),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(deselectedRowIndex),
        },
        currentSelectedRowKeys: [selectedRowKey],
        currentDeselectedRowKeys: [deselectedRowKey],
        selectedRowsData: [selectedRowsData],
      };

      component.gridOptions.onSelectionChanged(event);

      expect(component.indexOfEditedRow).toEqual(-1);
      expect(event.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should not call cancelEditData and set indexOfEditedRow when currentDeselectedRowKeys and currentSelectedRowKeys are populated but the new node is not in edit mode', () => {
      const selectedRowKey = '112';
      const deselectedRowKey = '113';
      const rows = [
        <any>{ isEditing: false, data: { id: selectedRowKey, isNewNode: false } },
        <any>{ isEditing: false, data: { id: deselectedRowKey, isNewNode: true } },
      ];
      const deselectedRowIndex = 1;
      const selectedRowsData = rows[0].data;
      const event = <any>{
        component: <any>{
          cancelEditData: jasmine.createSpy('cancelEditData'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(rows),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(deselectedRowIndex),
        },
        currentSelectedRowKeys: [selectedRowKey],
        currentDeselectedRowKeys: [deselectedRowKey],
        selectedRowsData: [selectedRowsData],
      };

      component.gridOptions.onSelectionChanged(event);

      expect(component.indexOfEditedRow).toEqual(-1);
      expect(event.component.cancelEditData).not.toHaveBeenCalled();
    });

    it('should disble the trashcan and not call cancelEditData when selectedRowData contains the placeholder row', () => {
      const selectedRowKey = '112';
      const deselectedRowKey = '113';
      const rows = [
        <any>{ isEditing: false, data: { id: selectedRowKey, isNewNode: false, isPlaceholderRow: true } },
        <any>{ isEditing: false, data: { id: deselectedRowKey, isNewNode: true, isPlaceholderRow: false } },
      ];
      const deselectedRowIndex = 1;
      const selectedRowsData = rows[0].data;
      const event = <any>{
        component: <any>{
          cancelEditData: jasmine.createSpy('cancelEditData'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(rows),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(deselectedRowIndex),
        },
        currentSelectedRowKeys: [selectedRowKey],
        currentDeselectedRowKeys: [deselectedRowKey],
        selectedRowsData: [selectedRowsData],
      };

      const selectedRowId = [];
      component.selectedRowId$.subscribe((result) => selectedRowId.push(result));

      component.gridOptions.onSelectionChanged(event);

      expect(component.indexOfEditedRow).toEqual(-1);
      expect(event.component.cancelEditData).not.toHaveBeenCalled();
      expect(selectedRowId[0]).toEqual(null);
    });
  });

  it('should set the customer forest Id on customerForestId extension property from gridOptions.extensionMethods', () => {
    const customerForestId = 'customer_ForestId';
    const wbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));

    fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const forestId = (component.gridOptions.extensionMethods as WBSGridExtensionMethods).customerForestId;

    expect(forestId).toEqual(customerForestId);
  });

  describe('onCellPrepared()', () => {
    it('should set a left colored border for all rows of type data on event.cellElement', () => {
      const node = {
        id: 'nodeid',
        forestId: 'forestId',
        nodeName: 'nodeName',
        treeId: 'treeId',
        color: 'blue',
      };
      const event = <any>{
        columnIndex: 1,
        rowType: 'data',
        data: node,
        cellElement: <any>{
          style: <any>{
            borderLeft: '',
            borderLeftColor: '',
          },
        },
      };

      component.gridOptions.onCellPrepared(event);

      expect(event.cellElement.style.borderLeft).toEqual('2px solid');
      expect(event.cellElement.style.borderLeftColor).toEqual(node.color);
    });

    [
      {
        data: {
          collapsedItems: [
            {
              id: 'nodeid',
              forestId: 'forestId',
              nodeName: 'nodeName',
              treeId: 'treeId',
              color: 'blue',
            },
          ],
          items: null,
        },
        color: 'blue',
      },
      {
        data: {
          collapsedItems: null,
          items: [
            {
              id: 'nodeid',
              forestId: 'forestId',
              nodeName: 'nodeName',
              treeId: 'treeId',
              color: 'red',
            },
          ],
        },
        color: 'red',
      },
    ].forEach((testCases) => {
      it('should set a left colored border on event.cellElement for all rows of type group that are displaying the category name using the color from a node item', () => {
        const event = <any>{
          displayValue: 'Area',
          rowType: 'group',
          data: testCases.data,
          cellElement: <any>{
            style: <any>{
              borderLeft: '',
              borderLeftColor: '',
            },
          },
        };

        component.gridOptions.onCellPrepared(event);

        expect(event.cellElement.style.borderLeft).toEqual('2px solid');
        expect(event.cellElement.style.borderLeftColor).toEqual(testCases.color);
      });
    });
  });
});
