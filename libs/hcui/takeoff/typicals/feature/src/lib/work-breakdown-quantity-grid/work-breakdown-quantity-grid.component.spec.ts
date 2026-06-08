import { SimpleChange, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { EMPTY, Subject, of } from 'rxjs';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridComponent } from './work-breakdown-quantity-grid.component';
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

  const hcuiEstimatesApiStub: HcuiEstimatesApi = <any>{
    estimateWbsTreeList$: EMPTY,
  };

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
      allWbsNodesList$: EMPTY,
      createNodeSuccess$: EMPTY,
      categoryWbsTagId: signal(''),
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
        provideZoneChangeDetection()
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

  it('should set gridOptions.noDataText to empty string after init', () => {
    // Arrange & Act
    initComponent();

    // Assert
    expect(component.gridOptions.noDataText).toBe('');
  });

  it('should register onSaved on gridOptions during ngOnInit so it is available before the grid renders in edit mode', () => {
    // Arrange & Act
    initComponent();

    // Assert
    expect(component.gridOptions.onSaved).toBeDefined();
  });

  it('should emit onWbsTagListUpdated via the onSaved handler registered in ngOnInit', () => {
    // Arrange
    initComponent();
    jest.spyOn(component.onWbsTagListUpdated, 'emit');
    const event = <any>{ changes: [{ data: { id: '1', name: 'tag1', quantity: 5 } }] };

    // Act
    component.gridOptions.onSaved(event);

    // Assert
    expect(component.onWbsTagListUpdated.emit).toHaveBeenCalledWith({ id: '1', name: 'tag1', quantity: 5 });
  });

  it('should display the WBS categories', () => {
    initComponent();
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown3',
        industry: Industry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown4',
        industry: Industry.Electrical,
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
      if (args === 'typicals.workBreakdown.treeNames.WorkBreakdown3') {
        return 'Phase';
      } else if (args === 'typicals.workBreakdown.treeNames.WorkBreakdown4') {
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

  it('should set the gridOptions on changeCategory', async () => {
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
    const tagsList = [{ id: '1', nodeName: 'tag1', forestId: '485', treeId: 'treeId2', deleted: false }];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.allWbsNodesList$ = of(tagsList);

    initComponent();

    await component.changeCategory({ id: 'treeId2', name: 'WorkBreakdown4' });

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(component.gridOptions.scrolling.mode).toEqual('virtual');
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
    ];

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.allWbsNodesList$ = of(tagsList);

    await component.changeCategory({ id: '123', name: 'WorkBreakdown3' });

    expect(await (component.gridOptions.dataSource as DataSource).store().totalCount({})).toEqual(
      expectedTagsList.length
    );
  });

  describe('onEditorPreparing', () => {
    it('should set the onFocusOut event handler when the editor parentType is a dataRow', () => {
      initComponent();
      const event = {
        parentType: 'dataRow',
        editorOptions: { onFocusOut: undefined },
      };

      component.onEditorPreparing(event);
      expect(event.editorOptions.onFocusOut).toBeDefined();
    });

    [true, false].forEach((testValue) => {
      it(`should${testValue ? ' ' : ' not '}call saveEditData when component hasEditData`, () => {
        initComponent();
        const event = {
          parentType: 'dataRow',
          editorOptions: { onFocusOut: jest.fn() },
          component: {
            hasEditData: () => {
              return testValue;
            },
            saveEditData: jest.fn(),
          },
        };

        component.onEditorPreparing(event);
        event.editorOptions.onFocusOut({});
        testValue
          ? expect(event.component.saveEditData).toHaveBeenCalled()
          : expect(event.component.saveEditData).not.toHaveBeenCalled();
      });
    });
  });

  it('should emit the wbs tag list updated when onSaved is called ', async () => {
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
    hcuiWbsApi.allWbsNodesList$ = of(tagsList);

    await component.changeCategory({ id: '123', name: 'WorkBreakdown3' });

    component.gridOptions.onSaved(event);

    expect(component.onWbsTagListUpdated.emit).toHaveBeenCalledWith({ id: '1', name: 'tag1', quantity: 3 });
  });

  it('should update selectedCategoryId and call updateDataSource when selectedCategory and wbsTagsList change', async () => {
    const selectedCategory = { id: '1', name: 'Category 1' };
    const wbsTagsList = [{ id: '1', name: 'Tag 1', quantity: 1 }];

    const updateDataSourceSpy = jest.spyOn(component as any, 'updateDataSource');
    const onEditorPreparingSpy = jest.spyOn(component, 'onEditorPreparing');

    component.selectedCategory = selectedCategory;
    component.wbsTagsList = wbsTagsList;

    await component.ngOnChanges({
      selectedCategory: {
        currentValue: selectedCategory,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
      wbsTagsList: {
        currentValue: wbsTagsList,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });

    expect(component.selectedCategoryId).toBe(selectedCategory.id);
    expect(updateDataSourceSpy).toHaveBeenCalled();
    expect(onEditorPreparingSpy).toBeDefined();
  });

  it('should filter and merge tags correctly when wbsTagsList is provided', async () => {
    const tagsList = [
      { id: '2', nodeName: 'tag2', treeId: '123', forestId: '485', deleted: true },
      { id: '1', nodeName: 'tag1', treeId: '123', forestId: '485', deleted: true },
      { id: '3', nodeName: 'tag3', treeId: '123', forestId: '485', deleted: null },
    ];

    const wbsTagsList: WbsTagForTypical[] = [
      { id: '2', name: 'tag2', quantity: 0, deleted: true },
      { id: '1', name: 'tag1', quantity: 5, deleted: true },
      { id: '3', name: 'tag3', quantity: 2, deleted: null },
    ];

    const expectedTagsList: WbsTagForTypical[] = [
      { id: '1', name: 'tag1', quantity: 5, deleted: true },
      { id: '3', name: 'tag3', quantity: 2, deleted: null },
    ];

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.allWbsNodesList$ = of(tagsList);
    initComponent();

    component.selectedCategory = { id: '123', name: 'Category 123' };
    component.wbsTagsList = wbsTagsList;

    await component.ngOnChanges({
      selectedCategory: new SimpleChange(null, component.selectedCategory, true),
      wbsTagsList: new SimpleChange(null, component.wbsTagsList, true),
    });

    expect(component.tagsList).toEqual(expectedTagsList);
  });

  it('should return the original tag when inputTag is not found', async () => {
    const tagsList = [
      { id: '1', nodeName: 'tag1', treeId: '123', forestId: '485', deleted: false },
      { id: '2', nodeName: 'tag2', treeId: '123', forestId: '485', deleted: true },
      { id: '3', nodeName: 'tag3', treeId: '123', forestId: '485', deleted: null },
    ];

    const wbsTagsList: WbsTagForTypical[] = [{ id: '4', name: 'tag4', quantity: 0, deleted: null }];

    const expectedTagsList: WbsTagForTypical[] = [
      { id: '1', name: 'tag1', quantity: 0, deleted: false },
      { id: '3', name: 'tag3', quantity: 0, deleted: null },
    ];

    const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
    hcuiWbsApi.allWbsNodesList$ = of(tagsList);

    initComponent();

    component.selectedCategory = { id: '123', name: 'Category 123' };
    component.wbsTagsList = wbsTagsList;

    await component.ngOnChanges({
      selectedCategory: new SimpleChange(null, component.selectedCategory, true),
      wbsTagsList: new SimpleChange(null, component.wbsTagsList, true),
    });

    expect(component.tagsList).toEqual(expectedTagsList);
  });

  describe('onCreateNewTagClick', () => {
    it('should set categoryWbsTagId on hcuiWbsApi and show popup when called', () => {
      // Arrange
      const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
      hcuiWbsApi.categoryWbsTagId = signal('');
      initComponent();
      component.selectedCategoryId = 'treeId1';

      // Act
      component.openCreateTagPopup();

      // Assert
      expect(hcuiWbsApi.categoryWbsTagId()).toBe('treeId1');
      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });

  });

  describe('closeCreateNewTagPopUp', () => {
    it('should set isCreateWbsPopupVisible to false when called', () => {
      // Arrange
      initComponent();
      component.isCreateWbsPopupVisible.set(true);

      // Act
      component.closeCreateTagPopup();

      // Assert
      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });
  });

  describe('createNodeSuccess$ subscription', () => {
    it('should call updateDataSource when createNodeSuccess$ emits and selectedCategoryId is set', () => {
      // Arrange
      const createNodeSubject = new Subject<void>();
      const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
      hcuiWbsApi.createNodeSuccess$ = createNodeSubject.asObservable();
      hcuiWbsApi.allWbsNodesList$ = of([]);
      initComponent();
      component.selectedCategoryId = 'treeId1';
      const updateDataSourceSpy = jest.spyOn(component as any, 'updateDataSource');

      // Act
      createNodeSubject.next();

      // Assert
      expect(updateDataSourceSpy).toHaveBeenCalled();
    });

    it('should not call updateDataSource when createNodeSuccess$ emits and selectedCategoryId is not set', () => {
      // Arrange
      const createNodeSubject = new Subject<void>();
      const hcuiWbsApi = TestBed.inject(HcuiWbsApi);
      hcuiWbsApi.createNodeSuccess$ = createNodeSubject.asObservable();
      initComponent();
      component.selectedCategoryId = undefined;
      const updateDataSourceSpy = jest.spyOn(component as any, 'updateDataSource');

      // Act
      createNodeSubject.next();

      // Assert
      expect(updateDataSourceSpy).not.toHaveBeenCalled();
    });
  });
});
