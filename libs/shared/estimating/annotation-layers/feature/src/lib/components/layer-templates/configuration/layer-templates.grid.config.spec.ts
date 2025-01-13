import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { LayerTemplatesGridColumnDefinition } from './layer-templates.column.definition';
import { LayerTemplatesGridConfig } from './layer-templates.grid.config';

describe('LayerTemplatesGridConfig', () => {
  const ColumnDefinitionMock = {
    name: {
      dataField: 'nameField',
    },
    industries: {
      dataField: 'industryField',
    },
    description: {
      dataField: 'descriptionField',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        LayerTemplatesGridConfig,
        { provide: LayerTemplatesGridColumnDefinition, useValue: ColumnDefinitionMock },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(LayerTemplatesGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['nameField', 'industryField', 'descriptionField'];
    const config = TestBed.inject(LayerTemplatesGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('getGridOptions should return correct custom options', () => {
    const config = TestBed.inject(LayerTemplatesGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.selection.mode).toBe('single');
    expect(gridOptions.scrolling.showScrollbar).toBe('onHover');
    expect(gridOptions.editing.mode).toBe('cell');
    expect(gridOptions.sorting.mode).toBe('multiple');
    expect(gridOptions.toolbarOptions.visible).toBeTrue();
  });
});
