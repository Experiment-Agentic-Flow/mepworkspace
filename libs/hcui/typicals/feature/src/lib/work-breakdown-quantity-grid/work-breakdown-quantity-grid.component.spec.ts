import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkBreakdownQuantityGridComponent } from './work-breakdown-quantity-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';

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

  const partialExpectedGridOptions = {
    editing: {
      allowUpdating: false,
    },
    keyExpr: 'id',
    selection: {
      mode: 'single',
      showRowSelector: true,
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    selectedRowKeys: [],
    hoverStateEnabled: true,
    showColumnLines: false,
    showColumnHeaders: false,
    toolbarOptions: {
      visible: true,
      items: [],
    },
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

  describe('ngOninit', () => {
    it('should configure the grid options', () => {
      initComponent();

      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });
  });
});
