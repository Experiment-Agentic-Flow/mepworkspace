import { TestBed } from '@angular/core/testing';
import { DrawingGridColumnDefinition } from '@hcworkspace/shared/estimating/drawings/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CompareDrawingsListGridConfig } from './compare-drawings-list-grid-config';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

describe('CompareDrawingsListGridConfig', () => {
  beforeEach(() => {
    const DrawingGridColumnDefinitionMock = {
      name: {
        dataField: 'name',
      },
      hasAnnotations: {
        dataField: 'hasAnnotations',
      },
      scale: {
        dataField: 'scale',
      },
      uploaded: {
        dataField: 'uploaded',
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        CompareDrawingsListGridConfig,
        { provide: DrawingGridColumnDefinition, useValue: DrawingGridColumnDefinitionMock },
      ],
    });
  });

  it('should create an instance', () => {
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);
    expect(gridConfig).toBeTruthy();
  });

  it('should provide the columns to the drawings list grid', () => {
    const dataFields = ['name', 'scale', 'hasAnnotations', 'uploaded'];
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);

    expect(gridConfig.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridConfig.options.columns[index].dataField).toEqual(dataField);
    });
  });
  it('should set customCellTemplate for name column with DrawingFullNameCellTemplateComponent', () => {
    const gridConfig = TestBed.inject(CompareDrawingsListGridConfig);
    const nameColumn = gridConfig.options.columns.find(col => col.dataField === 'name');
    expect(nameColumn.customCellTemplate).toBeDefined();
    expect(nameColumn.customCellTemplate.templateName).toBe('drawingFullNameCellTemplate');
    expect(nameColumn.customCellTemplate.component).toBe(DrawingFullNameCellTemplateComponent);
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

      expect(gridConfig.options).toEqual(expect.objectContaining({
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
      }));
    });
  });
});
