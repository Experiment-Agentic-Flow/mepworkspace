import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import { WbsFacade, WbsReferenceData, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { using } from 'jasmine-test-cases';
import { MEPGridComponent, SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('ManageWorkBreakdownsComponent', () => {
  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return EMPTY;
    },
    customerWbsNodes$: of([]),
    isWbsUpdateInProgress$: of(false),
    deletedWbsNodes$: of([]),
    getWbsReferenceData() {},
    toggleManageWbsSlider() {},
    bulkUpdateNodes() {},
  };

  const wbsStateService = <any>{
    get estimateRegion$() {
      return EMPTY;
    },
    get estimateIndustry$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        ManageWorkBreakdownsComponent,
        MockComponent(SliderPanelComponent),
        MockComponent(MEPGridComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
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

    component.onCancel();

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('onCancel() should cancel dxGridInstance', () => {
    const wbsNode: WbsNode = <any>{
      nodeName: 'Custom',
      treeId: '',
      treeName: '',
    };
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          hasEditData: jasmine.createSpy('hasEditData').and.returnValue([wbsNode]),
          cancelEditData: jasmine.createSpy('cancelEditData'),
        },
      },
    };

    component.onCancel();
    expect(component.mepGrid.dxGrid.instance.hasEditData).toBeDefined();
    expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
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
    };
    component.dataSource = <any>{};

    component.ngOnInit();

    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.editing.mode).toEqual('row');
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.onRowRemoved).toBeDefined();
    expect(component.gridOptions.onSelectionChanged).toBeDefined();
    expect(component.gridOptions.editing.allowUpdating).toBeDefined();
    expect(component.gridOptions.editing.allowUpdating).toEqual(false);
    expect(component.gridOptions.onRowValidating).toBeDefined();
    expect(component.gridOptions.onSaved).toBeDefined();
    expect(component.gridOptions.paging.enabled).toEqual(true);
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('onRowRemoved() should set isEnableDeleteButtonSource with false', () => {
    component.gridOptions.onRowRemoved(<any>{});
    const emit = [];
    component.isEnableDeleteButton$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
  });

  it('<any>{} should set isNewRowValid with true', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    component.isNewRowValid = false;
    fixture.detectChanges();

    component.gridOptions.onEditCanceled(<any>{});
    fixture.detectChanges();

    expect(component.isNewRowValid).toEqual(true);
  });

  it('deleteSelectedNode() should add selectedNode to nodesToBeDeleted and delete the row when the node is an existing one', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    const wbsNode: WbsNode = <any>{
      nodeName: 'Area 5',
      treeId: '',
      treeName: '',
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

    component.deleteSelectedNode();

    expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
    expect(component.selectedItemKeys.length).toEqual(0);
    expect(component.nodesToBeDeleted).toEqual([wbsNode]);
  });

  it('should add the delete button to the beginning of the toolbar', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const args = { toolbarOptions: { items: [{ name: 'deleteButton' }] } };

    component.gridOptions.onToolbarPreparing(args);
    fixture.detectChanges();

    expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'editButtonsTemplate' });
  });

  it('should call onRowValidating', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const args = { isValid: true };

    component.gridOptions.onRowValidating(args);
    fixture.detectChanges();

    expect(args.isValid).toEqual(true);
  });

  it('should set wbsNodes on updateDataSource', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    wbsFacade.customerWbsNodes$ = of(<WbsNode[]>[wbsNode]);
    component.updateDataSource();

    expect(component.wbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('onSelectionChanged() should enable the delete icon', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });
    const options: any = { selectedRowKeys: selectedItemKeys };
    fixture.detectChanges();
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          hasEditData: () => false,
        },
      },
    };
    component.gridOptions.onSelectionChanged(options);

    let isEnableDeleteButtonResult = false;
    component.isEnableDeleteButton$
      .pipe(take(1))
      .subscribe((isEnableDeleteButton) => (isEnableDeleteButtonResult = isEnableDeleteButton));
    expect(isEnableDeleteButtonResult).toBeTruthy();
  });

  [{ options: undefined }, { options: null }, { options: {} }].forEach((testCase) => {
    it('onSelectionChanged() should not enable the delete icon', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;

      const options = testCase.options;
      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(options);

      let isEnableDeleteButtonResult = false;
      component.isEnableDeleteButton$
        .pipe(take(1))
        .subscribe((isEnableDeleteButton) => (isEnableDeleteButtonResult = isEnableDeleteButton));

      expect(isEnableDeleteButtonResult).toBeFalsy();
    });
  });

  it('onSave() should call bulkUpdateNodes() method', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of('customerId'));

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));
    const wbsReferenceData: WbsReferenceData = <any>{
      treeId: 'regionIndustryReferenceTreeId',
    };
    spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

    const nodes: WbsNode[] = [
      <WbsNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
        nodeName: 'nodeName',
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
    component.onSave();

    expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(nodes, 'customerId', 'regionIndustryReferenceTreeId');
  });

  using
    .cases([{ treeId: 'treeId' }, 'treeId'], [undefined, undefined])
    .it('ngOnInit() should set regionIndustryReferenceTreeId', (wbsReferenceData, expectedResult) => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);

      spyOnProperty(wbsStateService, 'estimateRegion$').and.returnValue(of('UK'));
      spyOnProperty(wbsStateService, 'estimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.regionIndustryReferenceTreeId).toEqual(expectedResult);
    });
});
