import { TestBed } from '@angular/core/testing';
import { SelectModelPropertiesColumnDefinition } from './select-model-properties-grid-column-definition';
import { SelectModelPropertiesGridConfig } from './select-model-properties-grid.config';

describe('SelectModelPropertiesGridConfig', () => {
  const SelectModelPropertiesColumnDefinitionMock = {
    selection: {
      dataField: '',
    },
    name: {
      dataField: 'name',
    },
    setName: {
      dataField: 'setName',
    },
    type: {
      dataField: 'type',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SelectModelPropertiesGridConfig,
        { provide: SelectModelPropertiesColumnDefinition, useValue: SelectModelPropertiesColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(SelectModelPropertiesGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns for version drawings', () => {
    const dataFields = ['', 'name', 'setName', 'type'];
    const config = TestBed.inject(SelectModelPropertiesGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(SelectModelPropertiesGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(SelectModelPropertiesGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
