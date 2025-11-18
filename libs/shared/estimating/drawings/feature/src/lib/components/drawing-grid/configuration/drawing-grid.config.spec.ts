import { TestBed } from '@angular/core/testing';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { DrawingGridConfig } from './drawing-grid.config';

describe('DrawingGridConfig', () => {
  const DrawingGridColumnDefinitionMock = {
    selection: {
      dataField: '',
    },

    thumbnailPath: {
      dataField: 'thumbnailPath',
    },
    name: {
      dataField: 'originalFileName',
    },
    numberText: {
      dataField: 'numberText',
    },
    versionText: {
      dataField: 'V1',
    },
    hasAnnotations: {
      dataField: 'hasAnnotations',
    },
    hasAIDetections: {
      dataField: 'hasPendingAIDetection',
    },
    status: {
      dataField: 'status',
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingGridConfig,
        { provide: DrawingGridColumnDefinition, useValue: DrawingGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns', () => {
    const dataFields = [
      '',
      'thumbnailPath',
      'numberText',
      'originalFileName',
      'V1',
      'hasAnnotations',
      'hasPendingAIDetection',
      'status',
      'scale',
      'createdDate',
      'previousVersions',
    ];
    const config = TestBed.inject(DrawingGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(DrawingGridConfig);
    const spy = jest.spyOn(config, 'getGridOptions');
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
