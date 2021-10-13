import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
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
    toggleManageWbsSlider() {},
    bulkUpdateNodes() {},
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

  it('should call toggleManageWbsSlider with false disable the trashcan button when onCancel is called', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      },
    };

    component.onCancel();

    const isDeleteButtonEnabledSource = [];
    component.isDeleteButtonEnabled$.subscribe((result) => isDeleteButtonEnabledSource.push(result));

    expect(isDeleteButtonEnabledSource[0]).toEqual(false);

    const deleteTagTooltip = [];
    component.deleteTagTooltip$.subscribe((result) => deleteTagTooltip.push(result));

    expect(deleteTagTooltip[0]).toEqual('en.workBreakdownStructure.deleteTagDisabled');
    expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('ngOnInit() should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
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
    expect(component.gridOptions.onRowClick).toBeDefined();
    expect(component.gridOptions.onRowRemoved).toBeDefined();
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

    expect(component.activeWbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('onRowRemoved() should set isDeleteButtonEnabledSource with false', () => {
    component.gridOptions.onRowRemoved(<any>{});
    const emit = [];
    component.isDeleteButtonEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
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
      component.selectedItemKey = '0';

      component.deleteSelectedNode();

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(0);
      expect(component.selectedItemKey).toEqual(null);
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

      component.deleteSelectedNode();

      const defaultNodeToDelete = { ...defaultNode };
      defaultNodeToDelete.deleted = true;

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(component.selectedItemKey).toEqual(null);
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

      component.deleteSelectedNode();

      const defaultNodeToDelete = { ...selectedNode };
      defaultNodeToDelete.forestId = customerForestId;
      defaultNodeToDelete.deleted = false;
      defaultNodeToDelete.isDefaultNodeCopy = true;

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(component.selectedItemKey).toEqual(null);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith([defaultNodeToDelete], customerForestId, defaultNodeToDelete.treeId);
    });
  });

  describe('onRowClick()', () => {
    it('should not do anything if event is null', () => {
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(null);

      expect(component.selectedItemKey).toEqual(undefined);
    });

    it('should disable the trashcan button if the row if it was already selected', () => {
      const selectedItemKey = 'id';
      component.selectedItemKey = selectedItemKey;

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

      const isDeleteButtonEnabledSource = [];
      component.isDeleteButtonEnabled$.subscribe((result) => isDeleteButtonEnabledSource.push(result));

      expect(isDeleteButtonEnabledSource[0]).toEqual(false);

      const deleteTagTooltip = [];
      component.deleteTagTooltip$.subscribe((result) => deleteTagTooltip.push(result));

      expect(deleteTagTooltip[0]).toEqual('en.workBreakdownStructure.deleteTagDisabled');

      expect(component.selectedItemKey).toEqual(null);
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(1);
    });

    it('should enable the trashcan button if the row if it was not already selected', () => {
      const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
      const component = fixture.componentInstance;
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

      const isDeleteButtonEnabledSource = [];
      component.isDeleteButtonEnabled$.subscribe((result) => isDeleteButtonEnabledSource.push(result));

      expect(isDeleteButtonEnabledSource[0]).toEqual(true);

      const deleteTagTooltip = [];
      component.deleteTagTooltip$.subscribe((result) => deleteTagTooltip.push(result));

      expect(deleteTagTooltip[0]).toEqual('en.workBreakdownStructure.deleteTagEnabled');

      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(0);
    });
  });

  it('delete button should be disabled when isDeleteButtonEnabled is false', () => {
    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    component.isDeleteButtonEnabled$ = of(false);

    fixture.detectChanges();

    const result = [];
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((isDisabled) => {
      result.push(isDisabled);
    });

    expect(result[0]).toEqual(true);
  });

  it('should set toolbar items properly', () => {
    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    const deleteTagTooltip = 'deleteTagTooltip';
    component.deleteTagTooltip$ = of(deleteTagTooltip);

    fixture.detectChanges();

    const result = [];
    component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
      result.push(tooltipText);
    });

    expect(result[0]).toEqual(deleteTagTooltip);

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
});
