import { TestBed } from '@angular/core/testing';
import { VersionDrawingsColumnDefinition } from './version-drawings-column-definition';
import { VersionDrawingsConfig } from './version-drawings.config';

describe('VersionDrawingsConfig', () => {
  const VersionDrawingsColumnDefinitionMock = {
    selection: {
      dataField: '',
    },
    name: {
      dataField: 'originalFileName',
    },
    versionText: {
      dataField: 'V1',
    },
    uploaded: {
      dataField: 'createdDate',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        VersionDrawingsConfig,
        { provide: VersionDrawingsColumnDefinition, useValue: VersionDrawingsColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(VersionDrawingsConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns for version drawings', () => {
    const dataFields = ['', 'originalFileName', 'V1', 'createdDate'];
    const config = TestBed.inject(VersionDrawingsConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(VersionDrawingsConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(VersionDrawingsConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
