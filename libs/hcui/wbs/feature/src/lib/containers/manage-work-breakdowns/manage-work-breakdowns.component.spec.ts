import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import { WbsFacade, WbsReferenceData, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_engine';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { Directive, Input } from '@angular/core';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

describe('ManageWorkBreakdownsComponent', () => {
  @Directive({ selector: '[cdkTrapFocus]' })
  class CdkTrapFocusStubDirective {
    @Input() cdkTrapFocus;
  }

  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return EMPTY;
    },
    get customerWbsNodes$() {
      return of([]);
    },
    isWbsUpdateInProgress$: of(false),
    get deletedWbsNodes$() {
      return of([]);
    },
    get lastUsedNode$() {
      return of([]);
    },
    get defaultNodeCopies$() {
      return of([]);
    },
    getWbsReferenceData() {},
    toggleManageWbsSlider() {},
    bulkUpdateNodes() {},
    resetLastUserWbsNode() {},
  };

  const wbsStateService = <any>{
    get estimateRegion$() {
      return EMPTY;
    },
    get estimateIndustry$() {
      return EMPTY;
    },
    get featureProWBS$() {
      return of(false);
    },
    get featureProFixedWBS$() {
      return of(false);
    },
    get estimateWbsTreeList$() {
      return EMPTY;
    },
  };

  let wbsNodeEmpty: WbsNode;

  let wbsNode: WbsNode;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        ManageWorkBreakdownsComponent,
        SliderPanelComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
        CdkTrapFocusStubDirective,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    wbsNodeEmpty = <any>{
      nodeName: 'nodeName',
      treeId: '',
      treeName: '',
    };
    wbsNode = {
      id: 'id',
      nodeName: 'nodeName',
      treeId: 'regionIndustryReferenceTreeId',
      forestId: 'customerForestId',
      deleted: false,
    };
    fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancel() ', () => {
    it('should call toggleManageWbsSlider with false', () => {
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: jasmine.createSpy('hasEditData'),
            cancelEditData: jasmine.createSpy('cancelEditData'),
          },
        },
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

      component.onCancel();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should cancel dxGridInstance', () => {
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: jasmine.createSpy('hasEditData').and.returnValue([wbsNodeEmpty]),
            cancelEditData: jasmine.createSpy('cancelEditData'),
          },
        },
      };

      component.onCancel();

      expect(component.mepGrid.dxGrid.instance.hasEditData).toBeDefined();
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
    });
  });

  it('should call onCancel() and reset nodes lists on cancel button click', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));
    const wbsReferenceData: WbsReferenceData = <any>{
      treeId: 'regionIndustryReferenceTreeId',
    };
    spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          hasEditData: jasmine.createSpy('hasEditData').and.returnValue([wbsNodeEmpty]),
          cancelEditData: jasmine.createSpy('cancelEditData'),
        },
      },
    };
    const spyOnCancel = spyOn(component, 'onCancel').and.callThrough();
    component.nodesToBeDeleted.push(wbsNodeEmpty);
    component.nodesToBeAdded.push(wbsNodeEmpty);
    component.nodesToBeUpdated.push(wbsNodeEmpty);
    const cancelButton = fixture.debugElement.query(By.css('#btnCancelManageWbs')).nativeElement;
    cancelButton.click();

    expect(spyOnCancel).toHaveBeenCalledTimes(1);
    expect(component.nodesToBeDeleted).toEqual([]);
    expect(component.nodesToBeAdded).toEqual([]);
    expect(component.nodesToBeUpdated).toEqual([]);
    expect(component.gridOptions.onSaving).toBeDefined();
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

  it('onEditCanceled() should set isNewRowValid with true', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    component.isNewRowValid = false;
    fixture.detectChanges();

    component.gridOptions.onEditCanceled(<any>{});

    expect(component.isNewRowValid).toEqual(true);
  });

  describe('deleteSelectedNode()', () => {
    it('should add selectedNode to nodesToBeDeleted and delete the row when the node is an existing one and has the forest id equal to the customerForestId', () => {
      const customerForestId = '1234Forest';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      const wbsNodeNew: WbsNode = <WbsNode>{
        forestId: customerForestId,
        treeId: 'treeId2',
        id: 'nodeId2',
        nodeName: 'Area 5',
      };

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
            deleteRow: jasmine.createSpy('deleteRow'),
            getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([wbsNodeEmpty, wbsNodeNew]),
          },
        },
      };
      component.selectedItemKeys = ['1'];

      component.deleteSelectedNode();

      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
      expect(component.selectedItemKeys.length).toEqual(0);
      expect(component.nodesToBeDeleted).toEqual([wbsNodeEmpty]);
    });

    it('should remove the node from nodesToBeAdded if that node was previously marked as deleted', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      const wbsNodeNew1: WbsNode = <WbsNode>{
        forestId: 'forestId1',
        treeId: 'treeId1',
        id: 'nodeId1',
        nodeName: 'Area 1',
      };
      const wbsNodeNew2: WbsNode = <WbsNode>{
        forestId: 'forestId2',
        treeId: 'treeId2',
        id: 'nodeId2',
        nodeName: 'Area 2',
      };
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
            deleteRow: jasmine.createSpy('deleteRow'),
            getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([wbsNode]),
          },
        },
      };

      component.selectedItemKeys = ['1'];
      const nodes: WbsNode[] = [wbsNode, wbsNodeNew1, wbsNodeNew2];

      component.nodesToBeAdded = nodes;

      component.deleteSelectedNode();

      expect(component.nodesToBeAdded).toEqual([wbsNodeNew1, wbsNodeNew2]);
    });

    it('should add the copy of the selectedNode to nodesToBeDeleted when the node is a default existing one and has the forest id different of the customerForestId', () => {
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

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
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
      expect(component.nodesToBeDeleted).toEqual([defaultNodeToDelete]);
    });

    it('should add a copy of the selectedNode to nodesToBeDeleted when the node is a default non-existing one and has the forest id different of the customerForestId', () => {
      const customerForestId = '1234Forest';
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(customerForestId));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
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
      expect(component.nodesToBeDeleted).toEqual([defaultNodeToDelete]);
    });
  });

  it('should call onRowValidating', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const args = { isValid: true };

    component.gridOptions.onRowValidating(args);
    fixture.detectChanges();

    expect(component.isNewRowValid).toEqual(true);
  });

  it('should set wbsNodes on updateDataSource', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.activeWbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  describe('onSave() ', () => {
    it('should call bulkUpdateNodes() and toggleManageWbsSlider(false) methods if isNewRowValid is true', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');
      const resetLastUserWbsNodeSpy = spyOn(wbsFacade, 'resetLastUserWbsNode');
      const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

      const wbsTreeList = <any>[
        {
          id: 'treeId',
          name: 'workBreakdown',
          color: 'red',
        },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTreeList));

      const nodes: WbsNode[] = [
        wbsNode,
        <WbsNode>{
          forestId: 'forestId2',
          treeId: 'treeId2',
          id: 'nodeId2',
          nodeName: 'nodeName2',
        },
      ];

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: () => false,
          },
        },
      };

      component.nodesToBeDeleted = nodes;
      component.lastUsedNode = null;
      component.isNewRowValid = true;

      component.onSave();

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(nodes, 'customerId', 'treeId');
      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
      expect(resetLastUserWbsNodeSpy).not.toHaveBeenCalled();
    });

    it('should not call bulkUpdateNodes() and toggleManageWbsSlider(false) methods if isNewRowValid is false', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');
      const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: () => false,
          },
        },
      };

      component.isNewRowValid = false;

      component.onSave();

      expect(bulkUpdateNodesSpy).not.toHaveBeenCalled();
      expect(toggleManageWbsSliderSpy).not.toHaveBeenCalled();
    });

    it('should call saveEditData when dxGridInstance.hasEditData', () => {
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: jasmine.createSpy('hasEditData').and.returnValue([wbsNodeEmpty]),
            saveEditData: jasmine.createSpy('saveEditData').and.returnValue(Promise.resolve({})),
          },
        },
      };

      component.onSave();

      expect(component.mepGrid.dxGrid.instance.hasEditData).toBeDefined();
      expect(component.mepGrid.dxGrid.instance.saveEditData).toHaveBeenCalled();
    });

    it('should call resetLastUserWbsNode() method if the lastUsedNode was deleted', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const resetLastUserWbsNodeSpy = spyOn(wbsFacade, 'resetLastUserWbsNode');
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
      spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));
      const wbsReferenceData: WbsReferenceData = <any>{
        treeId: 'regionIndustryReferenceTreeId',
      };
      spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

      const nodes: WbsNode[] = [wbsNode];

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            hasEditData: () => false,
          },
        },
      };

      component.nodesToBeDeleted = nodes;
      component.lastUsedNode = nodes[0];
      component.isNewRowValid = true;

      component.onSave();

      expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnInit() ', () => {
    it('should set regionIndustryReferenceTreeId', () => {
      const wbsTreeList = <any>[
        {
          id: 'treeId',
          name: 'workBreakdown',
          color: 'red',
        },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTreeList));

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.regionIndustryReferenceTreeId).toEqual(wbsTreeList[0].id);
    });

    it('should set regionIndustryReferenceTreeId with undefined if wbsTreeList is empty', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of([]));

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.regionIndustryReferenceTreeId).not.toBeDefined();
    });

    it('should set the grid options', () => {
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
        selection: {
          showRowSelector: null,
        },
      };
      component.dataSource = <any>{};

      component.ngOnInit();

      expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.editing.mode).toEqual('row');
      expect(component.gridOptions.onRowRemoved).toBeDefined();
      expect(component.gridOptions.onRowClick).toBeDefined();
      expect(component.gridOptions.editing.allowUpdating).toBeDefined();
      expect(component.gridOptions.editing.allowUpdating).toEqual(false);
      expect(component.gridOptions.onRowValidating).toBeDefined();
      expect(component.gridOptions.onSaving).toBeDefined();
      expect(component.gridOptions.paging.enabled).toBeDefined();
      expect(component.gridOptions.paging.enabled).toEqual(true);
    });
  });

  using
    .cases(
      ['Level  1', [], false],
      ['Level 2', [], true],
      ['Level 3', [{ nodeName: 'Level 3', id: '13', treeId: '5665', forestId: '99834' }], true]
    )
    .it(
      'validateExistingWbs() should validate if the node name is unique',
      (nodeName, deletedNodes, expectedResult) => {
        const options = { value: nodeName };
        const forestId = '99834';
        const treeId = '5665';

        const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
        const wbsNodes: WbsNode[] = [
          { nodeName: 'Level 1', id: '12', treeId: treeId, forestId: forestId },
          { nodeName: 'Level 3', id: '13', treeId: treeId, forestId: 'defaultForest' },
        ];
        spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of(wbsNodes));

        const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.nodesToBeDeleted = deletedNodes;

        const result = component.validateExistingWbs(options);

        expect(result).toEqual(expectedResult);
      }
    );

  using.cases([true], [false]).it('onRowValidating() should return if the row is valid', (isValid) => {
    const event = { isValid: isValid };

    component.onRowValidating(event);

    expect(component.isNewRowValid).toEqual(isValid);
  });

  describe('onSavingWbs() ', () => {
    it('should remove the node from nodesToBeDeleted if that node was previously marked as deleted', () => {
      const nodes: WbsNode[] = [wbsNode];

      component.nodesToBeDeleted = [...nodes];

      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: 'nodeName',
            },
          },
        ],
      };

      component.onSavingWbs(event);

      expect(event.changes[0].data).toEqual(nodes[0]);
      expect(component.nodesToBeDeleted).toEqual([]);
    });

    it('onSavingWbs() should remove the node from nodesToBeDeleted and set the original details of the default node on the grid element if that default node was previously marked as deleted', () => {
      const nodeName = 'nodeName';
      const nodeId = 'nodeid';
      const treeId = 'treeId';
      const deletedNodes: WbsNode[] = [
        {
          forestId: 'customerforestId',
          treeId: treeId,
          id: nodeId,
          nodeName: nodeName,
          isDefaultNodeCopy: true,
          deleted: true,
        },
      ];
      const activeNodes: WbsNode[] = [
        {
          forestId: 'defaultForest',
          treeId: treeId,
          id: nodeId,
          nodeName: nodeName,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of(activeNodes));

      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.nodesToBeDeleted = deletedNodes;

      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: nodeName,
            },
          },
        ],
      };

      component.onSavingWbs(event);

      expect(event.changes[0].data).toEqual(activeNodes[0]);
      expect(component.nodesToBeDeleted).toEqual([]);
    });

    it('onSavingWbs() should reactivate the node with given nodeName if it was deleted and add it to nodesToBeAdded', () => {
      const nodeName = 'nodeName';
      const id = 'id';
      const customerForestId = 'customerForestId';
      const regionIndustryReferenceTreeId = 'regionIndustryReferenceTreeId';
      const wbsNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: true,
      };
      const expectedWbsNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: false,
      };
      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: nodeName,
              id: id,
            },
          },
        ],
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([wbsNode]));
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSavingWbs(event);

      expect(component.nodesToBeAdded).toEqual([expectedWbsNode]);
    });

    it('onSavingWbs() should reactivate the node if the new node name is not trimmed and add it to nodesToBeAdded', () => {
      const nodeName = 'nodeName';
      const id = 'id';
      const customerForestId = 'customerForestId';
      const regionIndustryReferenceTreeId = 'regionIndustryReferenceTreeId';
      const wbsNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: true,
      };
      const expectedWbsNode: WbsNode = {
        id: id,
        nodeName: nodeName.trim(),
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: false,
      };
      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: 'nodeName ',
              id: id,
            },
          },
        ],
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of([wbsNode]));
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSavingWbs(event);

      expect(component.nodesToBeAdded).toEqual([expectedWbsNode]);
    });

    it('onSavingWbs() should reactivate the node with given nodeName if it was a default deleted node and add it to nodesToBeAdded', () => {
      const nodeName = 'nodeName';
      const id = 'id';
      const customerForestId = 'customerForestId';
      const regionIndustryReferenceTreeId = 'regionIndustryReferenceTreeId';
      const defaultDeletedNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const expectedWbsNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: nodeName,
              id: id,
            },
          },
        ],
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultDeletedNode]));
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSavingWbs(event);

      expect(component.nodesToBeAdded).toEqual([expectedWbsNode]);
    });

    it('onSavingWbs() should create a new node if a node with given nodeName was not deleted and add it to nodesToBeAdded', () => {
      const nodeName = 'nodeName';
      const id = 'id';
      const customerForestId = 'customerForestId';
      const regionIndustryReferenceTreeId = 'regionIndustryReferenceTreeId';
      const wbsNode: WbsNode = {
        id: id,
        nodeName: nodeName,
        treeId: regionIndustryReferenceTreeId,
        forestId: customerForestId,
        deleted: false,
      };
      component.customerForestId = customerForestId;
      component.regionIndustryReferenceTreeId = regionIndustryReferenceTreeId;

      const event = {
        changes: [
          {
            type: 'insert',
            data: {
              nodeName: nodeName,
              id: id,
            },
          },
        ],
      };

      component.onSavingWbs(event);

      expect(component.nodesToBeAdded).toEqual([wbsNode]);
    });
  });

  it('onSaving() should not modify nodesToBeAdded and nodesToBeDeleted if the change type is not insert', () => {
    const event = {
      changes: [
        {
          type: 'notInsert',
        },
      ],
    };

    component.gridOptions.onSaving(event);

    expect(component.nodesToBeAdded).toEqual([]);
    expect(component.nodesToBeDeleted).toEqual([]);
  });

  it('onAddNode() should call addRow()', () => {
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          addRow: jasmine.createSpy('addRow'),
        },
      },
    };

    component.onAddNode();
    expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalledTimes(1);
  });

  it('should set tagName column options', () => {
    const tagNameColumn = component.tagName;
    expect(tagNameColumn.allowEditing).toBeTruthy();
    expect(tagNameColumn.dataField).toEqual('nodeName');
    expect(tagNameColumn.cssClass).toEqual('read-only-cell');
    expect(tagNameColumn.caption).toBeDefined();

    const requiredRule = tagNameColumn.validationRules[0] as RequiredRule;
    expect(requiredRule).toBeDefined();
    expect(requiredRule.type).toEqual('required');
    expect(requiredRule.trim).toBeTruthy();
    expect(requiredRule.message).toBeDefined();

    const customRule = tagNameColumn.validationRules[1] as CustomRule;
    expect(customRule.type).toEqual('custom');
    expect(customRule.message).toBeDefined();
    expect(customRule.ignoreEmptyValue).toBeTruthy();
    expect(customRule.reevaluate).toBeTruthy();
    expect(customRule.validationCallback).toBeDefined();

    const validateExistingWbsSpy = spyOn(component, 'validateExistingWbs');
    customRule.validationCallback({ value: wbsNode.nodeName });

    expect(validateExistingWbsSpy).toHaveBeenCalledWith({ value: wbsNode.nodeName });
  });

  it('should set toolbar items properly', () => {
    const toolbarItems = component.toolbarItems;

    expect(toolbarItems.length).toBe(2);
    expect(toolbarItems[0]).toBeDefined();
    expect(toolbarItems[0].tooltipText).toBeDefined();
    expect(toolbarItems[0].template).toEqual('addAction');

    expect(toolbarItems[1]).toBeDefined();
    expect(toolbarItems[1].tooltipText).toBeDefined();
    expect(toolbarItems[1].template).toEqual('deleteAction');
  });

  it('on #btnSaveManageWbs button click should call onSave() method', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));
    const wbsReferenceData: WbsReferenceData = <any>{
      treeId: 'regionIndustryReferenceTreeId',
    };
    spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    const spyOnSave = spyOn(component, 'onSave');
    fixture.detectChanges();

    const saveButton = fixture.debugElement.query(By.css('#btnSaveManageWbs')).nativeElement;
    saveButton.click();

    expect(spyOnSave).toHaveBeenCalled();
  });

  it('Cancel and Save buttons should be displayed', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));
    const wbsReferenceData: WbsReferenceData = <any>{
      treeId: 'regionIndustryReferenceTreeId',
    };
    spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    fixture.detectChanges();

    const cancelButton = fixture.debugElement.query(By.css('#btnCancelManageWbs')).nativeElement;

    const saveButton = fixture.debugElement.query(By.css('#btnSaveManageWbs')).nativeElement;

    expect(cancelButton).toBeDefined();
    expect(saveButton).toBeDefined();
  });

  describe('onActionItemClicked()', () => {
    it('should call onAddNode() if action is add', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'onAddNode');

      component.onActionItemClicked('add');

      expect(addSpy).toHaveBeenCalled();
    });

    it('should call deleteSelectedNode() if action is delete', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      const deleteSpy = spyOn(component, 'deleteSelectedNode');

      component.onActionItemClicked('delete');

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should not call deleteSelectedNode() or onAddNode() if action is undefined', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'onAddNode');
      const deleteSpy = spyOn(component, 'deleteSelectedNode');

      component.onActionItemClicked('');

      expect(addSpy).not.toHaveBeenCalled();
      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  it('delete button should be disabled when isDeleteButtonEnabled is false', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    component.isDeleteButtonEnabled$ = of(false);

    fixture.detectChanges();

    const result = [];
    component.toolbarItems[1].disableItem$.subscribe((isDisabled) => {
      result.push(isDisabled);
    });

    expect(result[0]).toEqual(true);
  });

  describe('onRowClick()', () => {
    it('should not do anything if event is null', () => {
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(null);

      expect(component.selectedItemKeys).toEqual([]);
    });

    it('should disable the trashcan button if the row if it was already selected', () => {
      const selectedItemKey = 'id';
      component.selectedItemKeys = [selectedItemKey];

      const event = {
        data: {
          id: selectedItemKey,
        },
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

      expect(component.selectedItemKeys).toEqual([]);
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalledTimes(1);
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(1);
    });

    it('should enable the trashcan button if the row if it was not already selected', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedItemKey = 'id';

      const event = {
        data: {
          id: selectedItemKey,
        },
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

      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalledTimes(0);
    });
  });
});
