import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkBreakdownQuantityGridComponent } from './work-breakdown-quantity-grid.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EMPTY, of } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';

describe('WorkBreakdownQuantityGridComponent', () => {
  let component: WorkBreakdownQuantityGridComponent;
  let fixture: ComponentFixture<WorkBreakdownQuantityGridComponent>;

  const getMockGridOptions = () => {
    return {
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      selection: {
        showRowSelector: undefined,
      },
      filterRow: {
        showOperationChooser: undefined,
      },
      paging: {
        pageSize: undefined,
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      columns: [
        {
          dataField: 'name',
        },
        {
          dataField: 'quantity',
        },
      ],
      stateStoring: { storageKey: '' },
      toolbarOptions: {},
    };
  };

  const hcuiEstimatesApiStub: HcuiEstimatesApi = <any> {
    estimateWbsTreeList$: EMPTY,
  }

  beforeEach(() => {
    const columnDefinitionsStub = {
      name: {},
      quantity: [],
    };

    const gridConfigStub = {
      getGridOptions() {
        return getMockGridOptions();
      },
    };

    const hcuiWbsApiStub = {
      wbsNodesList$: EMPTY
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        WorkBreakdownQuantityGridComponent,
      ],
      providers: [
        { provide: TypicalWbsGridConfig, useFactory: () => gridConfigStub },
        { provide: WorkBreakdownQuantityGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiWbsApi, useFactory: () => hcuiWbsApiStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiStub },
      ],
    })
      .overrideComponent(WorkBreakdownQuantityGridComponent, {
        set: {
          providers: [
            { provide: WorkBreakdownQuantityGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: TypicalWbsGridConfig, useValue: gridConfigStub },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(WorkBreakdownQuantityGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should display the WBS categories', () => {
    initComponent();
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown3',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown4',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];

    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId1',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown4',
      },
    ];

    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((args) => {
      if(args === 'typicals.workBreakdown.treeNames.WorkBreakdown3') {
        return 'Phase';
      } else if(args === 'typicals.workBreakdown.treeNames.WorkBreakdown4') {
        return 'Area';
      }
    });

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    initComponent();

    expect(component.wbsCategories).toEqual([
      { id: companyCategories[1].id, name: 'Area' },
      { id: companyCategories[0].id, name: 'Phase' },
    ]);
  });

  it('should set the selected category ', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId1',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown4',
      },
    ];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    component.changeCategory({ id: 'treeId2', name: 'WorkBreakdown4' });
    expect(component.selectedCategoryId).toEqual('treeId2');
  });

  it('should set the gridOptions on changeCategory', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId1',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown4',
      },
    ];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    component.changeCategory({ id: 'treeId2', name: 'WorkBreakdown4' });

    expect(component.gridOptions.editing.mode).toEqual( 'cell');
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual( 'onHover');
    expect(component.gridOptions.scrolling.rowRenderingMode).toEqual( 'virtual');
    expect(component.gridOptions.scrolling.mode).toEqual( 'virtual');
  });

  it('should set the tags in the grid based on the selected category', async () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: '123',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: '123',
        name: 'WorkBreakdown4',
      },
    ];

    
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    initComponent();
    const tagsList = [
      { id: '1', nodeName: 'tag1', forestId: '485', treeId: '123', quantity: 0 },
      { id: '5', nodeName: 'tag5', forestId: '485', treeId: '789', quantity: 0 },
      { id: '2', nodeName: 'tag2', forestId: '485', treeId: '123', quantity: 0 },
      { id: '3', nodeName: 'tag3', forestId: '485', treeId: '123', quantity: 0 },
    ];

    const expectedTagsList = [
      { id: '1', nodeName: 'tag1', forestId: '485', treeId: '123', quantity: 0 },
      { id: '2', nodeName: 'tag2', forestId: '485', treeId: '123', quantity: 0 },
      { id: '3', nodeName: 'tag3', forestId: '485', treeId: '123', quantity: 0 },
    ]

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.wbsNodesList$ = of(tagsList);

    component.changeCategory({ id: '123', name: 'WorkBreakdown3' });

    expect(await (component.gridOptions.dataSource as DataSource).store().totalCount({})).toEqual(expectedTagsList.length);
  });

  it('should emit the wbs tag list updated when onSaved is called ', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: '123',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: '123',
        name: 'WorkBreakdown4',
      },
    ];
    
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    initComponent();
    jest.spyOn(component.onWbsTagListUpdated, 'emit');
    component.gridOptions.onSaved = null;

    const event = <any>{
      changes: [{ data: { id: '1', name: 'tag1', quantity: 3 } }],
    };

    const tagsList = [
      { id: '1', nodeName: 'tag1', forestId: '485', treeId: '123', quantity: 0 },
      { id: '5', nodeName: 'tag5', forestId: '485', treeId: '789', quantity: 0 },
      { id: '2', nodeName: 'tag2', forestId: '485', treeId: '123', quantity: 0 },
      { id: '3', nodeName: 'tag3', forestId: '485', treeId: '123', quantity: 0 },
    ];

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.wbsNodesList$ = of(tagsList);

    component.changeCategory({ id: '123', name: 'WorkBreakdown3' });

    component.gridOptions.onSaved(event);

    expect(component.onWbsTagListUpdated.emit).toHaveBeenCalledWith({ id: '1', name: 'tag1', quantity: 3 });
  });
});
