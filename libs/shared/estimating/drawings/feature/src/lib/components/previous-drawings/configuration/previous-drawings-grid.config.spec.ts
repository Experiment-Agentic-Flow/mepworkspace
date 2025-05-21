import { TestBed } from '@angular/core/testing';
import { PreviousDrawingsGridColumnDefinition } from './previous-drawings-grid-column-definition';
import { PreviousDrawingsGridConfig } from './previous-drawings-grid.config';

describe('PreviousDrawingsGridConfig', () => {
  const PreviousDrawingGridColumnDefinitionMock = {
    highlighter: {
      dataField: 'highlighter',
    },
    blank1: {
      dataField: 'blank1',
    },
    numberText: {
      dataField: 'numberText',
    },
    name: {
      dataField: 'name',
    },
    versionText: {
      dataField: 'versionText',
    },
    blank2: {
      dataField: 'blank2',
    },
    scale: {
      dataField: 'scale',
    },
    uploaded: {
      dataField: 'createdDate',
    },
    showHidePreviousVersions: {
      dataField: 'previousVersions',
    },
    blank3: {
      dataField: 'blank3',
    },
    downloadPreviousVersion: {
      dataField: 'downloadPreviousVersion',
    },
    blank4: {
      dataField: 'blank4',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PreviousDrawingsGridConfig,
        { provide: PreviousDrawingsGridColumnDefinition, useValue: PreviousDrawingGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(PreviousDrawingsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      'highlighter',
      'blank1',
      'numberText',
      'name',
      'versionText',
      'blank2',
      'scale',
      'createdDate',
      'blank3',
      'downloadPreviousVersion',
      'blank4',
    ];
    const config = TestBed.inject(PreviousDrawingsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(PreviousDrawingsGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(PreviousDrawingsGridConfig);
    const spy = jest.spyOn(config, 'getGridOptions');
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
