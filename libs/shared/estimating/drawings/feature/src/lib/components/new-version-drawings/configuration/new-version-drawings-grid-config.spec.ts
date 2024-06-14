import { TestBed } from '@angular/core/testing';

import { NewVersionDrawingsGridConfig } from './new-version-drawings-grid-config';
import { NewVersionDrawingsGridColumnDefinition } from './new-version-drawings-grid-column-definition';

describe('NewVersionDrawingsGridConfig', () => {
  const newVersionDrawingsGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    uploaded: {
      dataField: 'createdDate',
    },
    link: {
      dataField: 'showLinkButton',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NewVersionDrawingsGridConfig,
        { provide: NewVersionDrawingsGridColumnDefinition, useValue: newVersionDrawingsGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(NewVersionDrawingsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns for version drawings', () => {
    const dataFields = ['name','createdDate', 'showLinkButton'];
    const config = TestBed.inject(NewVersionDrawingsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });


  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(NewVersionDrawingsGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(NewVersionDrawingsGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
