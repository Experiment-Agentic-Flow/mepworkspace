import { TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { CompareDrawingsListGridConfig } from './compare-drawings-list-grid-config';

describe('CompareDrawingsListGridConfig', () => {
  let allActiveDrawings$: BehaviorSubject<Drawing[]>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    jest.resetAllMocks();
    allActiveDrawings$ = new BehaviorSubject<Drawing[]>([]);
    drawingsFacade = {
      allActiveDrawings$,
    } as unknown as DrawingsFacade;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [CompareDrawingsListGridConfig, { provide: DrawingsFacade, useValue: drawingsFacade }],
    });
  });

  it('should create an instance', () => {
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);
    expect(gridConfig).toBeTruthy();
  });

  it('should set drawings from allActiveDrawings$', () => {
    const drawings = [{ id: 'drawing-1', name: 'Drawing 1' } as Drawing];
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

    allActiveDrawings$.next(drawings);

    expect(gridConfig.drawings).toEqual(drawings);
  });

  it('should provide the columns to the drawings list grid', () => {
    const dataFields = ['name', 'scale', 'hasAnnotations', 'createdDate'];
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

    expect(gridConfig.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridConfig.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set customCellTemplate for name column with DrawingFullNameCellTemplateComponent', () => {
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);
    const nameColumn = gridConfig.options.columns.find((col) => col.dataField === 'name');

    expect(nameColumn.customCellTemplate).toBeDefined();
    expect(nameColumn.customCellTemplate.templateName).toBe('drawingFullNameCellTemplate');
    expect(nameColumn.customCellTemplate.component).toBe(DrawingFullNameCellTemplateComponent);
    expect(nameColumn.sortingMethod).toBe(gridConfig.sortingMethod);
  });

  it('should configure uploaded column as a sortable date field', () => {
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);
    const uploadedColumn = gridConfig.options.columns.find((col) => col.dataField === 'createdDate');

    expect(uploadedColumn).toEqual(
      expect.objectContaining({
        dataField: 'createdDate',
        dataType: 'date',
        allowSorting: true,
        width: '15%',
      })
    );
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });

  describe('createGridOptions', () => {
    it('should create grid options and toolbar options', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.options).toEqual(
        expect.objectContaining({
          keyExpr: 'id',
          width: '100%',
          height: '100%',
          showBorders: true,
          showColumnLines: false,
          showRowLines: true,
          hoverStateEnabled: true,
          selection: { mode: 'single' },
          editing: { allowUpdating: false },
          noDataText: 'sharedDrawingCompareFeature.setup.noDrawings',
        })
      );
    });
  });

  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefined', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod(undefined, 'test-2')).toBe(-1);
    });

    it('should return 0 when value1 and value2 are undefined', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod(undefined, undefined)).toBe(0);
    });

    it('should return 1 when value2 is undefined', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod('test-1', undefined)).toBe(1);
    });

    it('should return 0 when values are equal', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod('test-1', 'test-1')).toBe(0);
    });

    it('should return -1 for numeric ascending values', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod('test 1', 'test 2')).toBe(-1);
    });

    it('should return 1 for numeric descending values', () => {
      const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

      expect(gridConfig.sortingMethod('test 2', 'test 1')).toBe(1);
    });
  });
});
