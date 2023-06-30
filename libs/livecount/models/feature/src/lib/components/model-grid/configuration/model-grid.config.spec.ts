import { TestBed } from '@angular/core/testing';
import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { ModelGridConfig } from './model-grid.config';

describe('ModelGridConfig', () => {
  const ModelGridColumnDefinitionMock = {
    selection: {
      dataField: '',
    },

    thumbnailPath: {
      dataField: 'thumbnailPath',
    },
    name: {
      dataField: 'name',
    },
    status: {
      dataField: 'status',
    },
    uploaded: {
      dataField: 'createdDate',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ModelGridConfig, { provide: ModelGridColumnDefinition, useValue: ModelGridColumnDefinitionMock }],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['', 'thumbnailPath', 'name', 'status', 'createdDate'];
    const config = TestBed.inject(ModelGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ModelGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
