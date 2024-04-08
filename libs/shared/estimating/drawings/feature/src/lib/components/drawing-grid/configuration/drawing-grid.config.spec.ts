import { TestBed } from '@angular/core/testing';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { DrawingGridConfig } from './drawing-grid.config';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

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
    versionText: {
      dataField: 'V1',
    },
    hasAnnotations: {
      dataField: 'hasAnnotations',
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

  it('should provide the right columns ', () => {
    const dataFields = ['', 'thumbnailPath', 'originalFileName', 'V1', 'hasAnnotations', 'status', 'scale', 'createdDate'];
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

  it('should set the option to include disableCellEditor', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config.options.disableCellEditor).toBeDefined();
  });

  it('should set the option to include disableCellEditor', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config.options.disableCellEditor).toBeDefined();
  });

  it('should test disableCellEditor ', () => {
    const config = TestBed.inject(DrawingGridConfig);
    const drawingCurrentVersion = { activeVersionId: undefined} as Drawing;
    const drawingPreviousVersion = { activeVersionId: "1"} as Drawing;
    expect(config.options.disableCellEditor("", 0, drawingCurrentVersion)).toBe(false);
    expect(config.options.disableCellEditor("", 0, drawingPreviousVersion)).toBe(true);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(DrawingGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
