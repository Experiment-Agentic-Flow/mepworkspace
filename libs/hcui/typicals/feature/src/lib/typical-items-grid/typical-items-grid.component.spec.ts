import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalItemsGridComponent } from './typical-items-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('TypicalItemsGridComponent', () => {
  let component: TypicalItemsGridComponent;
  let fixture: ComponentFixture<TypicalItemsGridComponent>;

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
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
      ],
      stateStoring: { storageKey: '' },
      dataSource: [
        { id: '1', name: 'dummy1' },
        { id: '2', name: 'dummy2' },
      ],
    };
  };

  beforeEach(() => {
    const columnDefinitionsStub = {
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      workBreakdownExtendedColumns: []
    };

    const gridConfigStub = {
      getGridOptions() {
        return getMockGridOptions();
      }
    };

    TestBed.configureTestingModule({
      imports: [
        TypicalItemsGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers:[
        { provide: TypicalItemsGridColumnDefinition, useFactory: () => { columnDefinitionsStub } },
        { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
      ]
    })
    .overrideComponent(TypicalItemsGridComponent, {
      set: {
        providers: [
          { provide: TypicalItemsGridColumnDefinition, useValue: columnDefinitionsStub },
          { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
        ],
      },
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('lengthAndCountCellLookupData() ', () => {
    it('should set cellText with value from assemblyCount for count column', () => {
      const cellData = {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { assemblyType: AssemblyType.Count, assemblyCount: 2, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
    
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TypicalItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyCount });
    });

    it('should set cellText with value from assemblyLength for length column', () => {
      const cellData = {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { assemblyType: AssemblyType.Length, assemblyLength: 3, annotationGroupId: 2 },
      };

      const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
      columnDefinitions.length = { dataField: 'length' };
      columnDefinitions.count = { dataField: 'count' };

      const fixture = TestBed.createComponent(TypicalItemsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = component.lengthAndCountCellLookupData(cellData);

      expect(result).toEqual({ cellText: cellData.data.assemblyLength });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Length, quantity: 4 },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Count, quantity: 5 },
      },
    ].forEach((testcase) => {
      it('should set cellText with quantity for non assembly items', () => {
        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const fixture = TestBed.createComponent(TypicalItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: testcase.data.quantity });
      });
    });

    [
      {
        column: {
          dataField: 'length',
          name: 'length',
        },
        data: { measureType: ItemMeasureType.Count },
      },
      {
        column: {
          dataField: 'count',
          name: 'count',
        },
        data: { measureType: ItemMeasureType.Length },
      },
    ].forEach((testcase) => {
      it('should set cellText with null when ItemMeasureType is different from column name', () => {
        const columnDefinitions = TestBed.inject(TypicalItemsGridColumnDefinition);
        columnDefinitions.length = { dataField: 'length' };
        columnDefinitions.count = { dataField: 'count' };

        const fixture = TestBed.createComponent(TypicalItemsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.lengthAndCountCellLookupData(testcase);

        expect(result).toEqual({ cellText: null });
      });
    });
  });
});
