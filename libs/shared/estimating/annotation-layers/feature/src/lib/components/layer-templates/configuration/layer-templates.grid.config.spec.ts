import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { LayerTemplatesGridConfig } from './layer-templates.grid.config';
import { LayerTemplatesGridColumnDefinition } from './layer-templates.column.definition';

describe('LayerTemplatesGridConfig', () => {
  const ColumnDefinitionMock = {
    name: {
      dataField: 'nameField',
    },
    industry: {
      dataField: 'industryField',
    },
    description: {
      dataField: 'descriptionField',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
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

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(LayerTemplatesGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
