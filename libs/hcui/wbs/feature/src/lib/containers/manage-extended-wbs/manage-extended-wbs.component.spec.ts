import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_engine';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { ManageExtendedWbsComponent } from './manage-extended-wbs.component';

describe('ManageExtendedWbsComponent', () => {
  let component: ManageExtendedWbsComponent;
  let fixture: ComponentFixture<ManageExtendedWbsComponent>;

  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return EMPTY;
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
    get estimateWbsTreeList$() {
      return of([]);
    },
    toggleManageWbsSlider() {},
    bulkUpdateNodes() {},
    createNode() {},
  };

  const wbsStateService = <any> {
    get estimateWbsTreeList$() {
      return EMPTY;
    },
  }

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
        { provide: WbsStateService, useFactory: () => wbsStateService}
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

  it('ngOnInit() should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
      columns: [{
        dataField: 'nodeName'
      }],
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
    expect(component.gridOptions.onEditCanceled).toBeDefined();
    expect(component.gridOptions.onRowClick).toBeDefined();
    expect(component.gridOptions.onRowValidating).toBeDefined();
    expect(component.gridOptions.onRowRemoved).toBeDefined();
    expect(component.gridOptions.onSaving).toBeDefined();
    expect(component.gridOptions.onSaved).toBeDefined();
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
  });

  it('on updateDataSource() should set activeWbsNodes and gridOptions.dataSource', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    const wbsNode: WbsNode = {
      id: 'id',
      nodeName: 'nodeName',
      treeId: 'regionIndustryReferenceTreeId',
      forestId: 'customerForestId',
      deleted: false,
    };

    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.customerWbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('on updateDataSource() should add nodes to empty categories', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    const treeId1 = '123';
    const colorTree1 = 'blue';
    const nameTree1 = 'Area';
    const treeId2 = '1234';
    const colorTree2 = 'red';
    const nameTree2 = 'System';
    const wbsTrees: WorkBreakdownTree[] = [
      { id: treeId1, name: nameTree1, color: colorTree1 },
      { id: treeId2, name: nameTree2, color: colorTree2 },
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

    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.customerWbsNodes[0]).toEqual(wbsNode);
    expect(component.customerWbsNodes.length).toEqual(2);
    expect(component.customerWbsNodes[1].treeId).toEqual(treeId2);
    expect(component.customerWbsNodes[1].nodeName).toEqual('en.workBreakdownStructure.treeNames.emptyCategory');
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('onRowRemoved() should set selectedRowId with null', () => {
    const emit = [];
    component.selectedRowId$.subscribe((result) => emit.push(result));

    component.gridOptions.onRowRemoved(<any>{});

    expect(emit[0]).toEqual(null);
  });

  it('onEditCanceled() should remove the empty added row', () => {
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue('rowKey'),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey'),
          deleteRow: jasmine.createSpy('deleteRow'),
          getDataSource() {
            return {
              items() {
                return [];
              },
            };
          },
        },
      },
    };

    component.gridOptions.onEditCanceled(<any>{});

    const newListOfItems = component.mepGrid.dxGrid.instance.getDataSource().items();
    expect(newListOfItems.length).toEqual(0);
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
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith([defaultNodeToDelete], customerForestId, defaultNodeToDelete.treeId);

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
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith([defaultNodeToDelete], customerForestId, defaultNodeToDelete.treeId);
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

    it('should disable the trashcan button if the row it was already selected', () => {
      const selectedItemKey = 'id';
      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      const event ={
        data: {
          id: selectedItemKey
        }
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            clearSelection: jasmine.createSpy('clearSelection'),
            hasEditData: () => true,
            cancelEditData: jasmine.createSpy('cancelEditData'),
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
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(2);
    });

    it('should enable the trashcan button if the row was not already selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('deleteTagEnabled');
      
      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;

      const emit = [];
      component.selectedRowId$.subscribe((result) => emit.push(result));

      fixture.detectChanges();

      const selectedItemKey = 'id';

      const event ={
        data: {
          id: selectedItemKey
        }
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: () => false,
            cancelEditData: jasmine.createSpy('cancelEditData'),
          },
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
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(0);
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
    customRule.validationCallback({ value: 'nodeName' });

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

    const event = {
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

  it('onSaved() should clear grid instance selection', () => {
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      },
    };

    const selectedRowId = [];
    component.selectedRowId$.subscribe((result) => selectedRowId.push(result));
    
    component.gridOptions.onSaved(<any>{});

    expect(selectedRowId[0]).toEqual(null);
    expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['Level  1', false],
      ['Level 2', true],
      ['Level 3', false]
    )
    .it(
      'validateExistingWbs() should validate if the node name is unique',
      (nodeName, expectedResult) => {
        const forestId = '99834';
        const treeId = '5665';
        const options = { value: nodeName, data: { treeId: treeId } };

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
      }
    );

  describe('onRowValidating()', () => {    
    it('should set newWbsTag with the new value and isNewRowValid to true if the new row is valid', () => {
      const oldNode = {
        id: 'oldId',
        forestId: 'oldForestId',
        nodeName: 'oldNodeName',
        treeId: 'oldTreeId',
      }
      const newNode = {...oldNode,
        nodeName: 'newNodeName',
      }
      const event = {
        isValid: true,
        oldData: oldNode,
        newData: newNode,
      };

     component.gridOptions.onRowValidating(event);

      expect(component.isNewRowValid).toEqual(true);  
    });  

    it('should set isNewRowValid to false if the new row is invalid', () => {
      const event = {
        isValid: false,
      };

      component.gridOptions.onRowValidating(event);
  
      expect(component.isNewRowValid).toEqual(false);  
    });  
  });

  describe('onSavingWbs() ', () => {
    it('should create the node from is the node is not a deleted one', () => {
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

      const event = {
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(createNodeSpy).toHaveBeenCalledWith(wbsNode);
    });

    it('onSavingWbs() should reactivate the node with given nodeName if it was deleted', () => {
      const customerForestId = 'customeForestId';
      const wbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: true,
        isDefaultNodeCopy: false,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([wbsNode]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewRowValid = true;
      
      component.newWbsTagNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: false,
        isDefaultNodeCopy: false
      };
      const event = {
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(bulkUpdateNodespy).toHaveBeenCalledWith([component.newWbsTagNode], customerForestId, wbsNode.treeId);
    });

    it('onSavingWbs() should reactivate the node with given nodeName if it was a default deleted node', () => {
      const customerForestId = 'customeForestId';
      const wbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([wbsNode]));
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewRowValid = true;
      
      component.newWbsTagNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'regionIndustryReferenceTreeId',
        forestId: customerForestId,
        deleted: false,
        isDefaultNodeCopy: true
      };
      const event = {
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(bulkUpdateNodespy).toHaveBeenCalledWith([component.newWbsTagNode], customerForestId, wbsNode.treeId);
    });

    it('onSavingWbs() should not create a new node if the row is invalid', () => {
      const customerForestId = 'customeForestId';

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      const bulkUpdateNodespy = spyOn(wbsFacade, 'createNode');

      fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewRowValid = false;
  
      const event = {
        changes: [
          {
            type: 'update',
          },
        ],
      };

      component.gridOptions.onSaving(event);

      expect(bulkUpdateNodespy).not.toHaveBeenCalled();
    });
  });
});
