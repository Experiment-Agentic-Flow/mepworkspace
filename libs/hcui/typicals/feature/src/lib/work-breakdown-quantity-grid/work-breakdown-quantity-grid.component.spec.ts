import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkBreakdownQuantityGridComponent } from './work-breakdown-quantity-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EMPTY, of } from 'rxjs';
import DataSource from 'devextreme/data/data_source';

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

  it('should set the gridOptions on ngOnInit', () => {
    initComponent();
    component.ngOnInit();

    expect(component.gridOptions.editing.mode).toEqual( 'cell');
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual( 'onHover');
    expect(component.gridOptions.scrolling.rowRenderingMode).toEqual( 'virtual');
    expect(component.gridOptions.scrolling.mode).toEqual( 'virtual');
  });

  it('should set the tags in the grid based on the selected category', async () => {
    initComponent();
    component.selectedCategory = '123';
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

    component.ngOnChanges();

    expect(await (component.gridOptions.dataSource as DataSource).store().totalCount({})).toEqual(expectedTagsList.length);
  });
});
